"""
Catalog I/O for the NarraLeaf-Studio i18n tool.

A catalog lives at ``<project>/src/shared/i18n/catalog``. Each sub-folder is a
locale (``en``, ``zh``, …); each ``*.ts`` file inside is one namespace exporting
a plain object of nested string values (plurals are ``{ one, other }`` objects).

We parse these TypeScript files with a small hand-rolled scanner (robust against
comments, single/double/back-quotes, ``as const`` / ``satisfies`` wrappers) and,
on save, regenerate the target-locale files in the project's own formatting. The
source locale is never written.

Pure standard library — no third-party dependencies.
"""

from __future__ import annotations

import json
import os
from typing import Dict, List, Optional, Tuple, Union

CATALOG_REL = os.path.join("src", "shared", "i18n", "catalog")

# A nested value tree: string leaves, dict branches.
ValueTree = Dict[str, Union[str, "ValueTree"]]


# --------------------------------------------------------------------------- #
# Locale display names (autonyms)                                             #
# --------------------------------------------------------------------------- #

AUTONYMS: Dict[str, str] = {
    "en": "English",
    "en-US": "English (US)",
    "en-GB": "English (UK)",
    "zh": "简体中文",
    "zh-CN": "简体中文",
    "zh-Hans": "简体中文",
    "zh-TW": "繁體中文",
    "zh-HK": "繁體中文",
    "zh-Hant": "繁體中文",
    "ja": "日本語",
    "ko": "한국어",
    "fr": "Français",
    "de": "Deutsch",
    "es": "Español",
    "es-ES": "Español",
    "it": "Italiano",
    "pt": "Português",
    "pt-BR": "Português (Brasil)",
    "ru": "Русский",
    "uk": "Українська",
    "pl": "Polski",
    "nl": "Nederlands",
    "tr": "Türkçe",
    "vi": "Tiếng Việt",
    "th": "ไทย",
    "id": "Bahasa Indonesia",
    "ar": "العربية",
}


def locale_autonym(code: str) -> str:
    """The language's own name, falling back to the raw code."""
    return AUTONYMS.get(code, code)


def format_locale_label(code: str) -> str:
    """e.g. "简体中文（zh）" — autonym plus code, matching the design."""
    return f"{locale_autonym(code)}（{code}）"


# --------------------------------------------------------------------------- #
# TypeScript object-literal scanner                                            #
# --------------------------------------------------------------------------- #

_IDENT_START = set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_$")
_IDENT_PART = _IDENT_START | set("0123456789")

# Sentinel for "a value that is not translatable text" (number, boolean,
# function, template literal with substitutions, array, …).
_SKIP = object()


class _Scanner:
    """A minimal scanner over TS source that understands strings, comments and
    object literals well enough to extract nested string catalogs."""

    def __init__(self, text: str) -> None:
        self.s = text
        self.i = 0
        self.n = len(text)

    # -- low level ---------------------------------------------------------- #

    def _skip_trivia(self) -> None:
        """Skip whitespace and // and /* */ comments."""
        s, n = self.s, self.n
        while self.i < n:
            c = s[self.i]
            if c in " \t\r\n\f\v ﻿":
                self.i += 1
            elif c == "/" and self.i + 1 < n and s[self.i + 1] == "/":
                self.i += 2
                while self.i < n and s[self.i] not in "\r\n":
                    self.i += 1
            elif c == "/" and self.i + 1 < n and s[self.i + 1] == "*":
                self.i += 2
                while self.i + 1 < n and not (s[self.i] == "*" and s[self.i + 1] == "/"):
                    self.i += 1
                self.i += 2
            else:
                break

    def _read_string(self) -> str:
        """Read a ' or " delimited string starting at the quote. Returns the
        decoded (unescaped) value; leaves index just past the closing quote."""
        s, n = self.s, self.n
        quote = s[self.i]
        self.i += 1
        out: List[str] = []
        while self.i < n:
            c = s[self.i]
            if c == "\\":
                self.i += 1
                out.append(self._read_escape())
            elif c == quote:
                self.i += 1
                return "".join(out)
            else:
                out.append(c)
                self.i += 1
        return "".join(out)  # unterminated — return what we have

    def _read_escape(self) -> str:
        """Decode one escape sequence; index is at the char after the backslash."""
        s, n = self.s, self.n
        if self.i >= n:
            return ""
        c = s[self.i]
        self.i += 1
        simple = {
            "n": "\n", "t": "\t", "r": "\r", "b": "\b", "f": "\f",
            "v": "\v", "0": "\0", "\\": "\\", "'": "'", '"': '"', "`": "`",
            "\n": "", "\r": "",
        }
        if c in simple:
            return simple[c]
        if c == "u":
            if self.i < n and s[self.i] == "{":
                self.i += 1
                start = self.i
                while self.i < n and s[self.i] != "}":
                    self.i += 1
                hexstr = s[start:self.i]
                self.i += 1  # skip }
                try:
                    return chr(int(hexstr, 16))
                except ValueError:
                    return ""
            hexstr = s[self.i:self.i + 4]
            self.i += 4
            try:
                return chr(int(hexstr, 16))
            except ValueError:
                return ""
        if c == "x":
            hexstr = s[self.i:self.i + 2]
            self.i += 2
            try:
                return chr(int(hexstr, 16))
            except ValueError:
                return ""
        return c  # unknown escape → the character itself

    def _read_template(self) -> Union[str, object]:
        """Read a backtick template. If it has no ``${}`` substitution, return the
        decoded text; otherwise skip it (return _SKIP)."""
        s, n = self.s, self.n
        self.i += 1  # opening backtick
        out: List[str] = []
        has_sub = False
        while self.i < n:
            c = s[self.i]
            if c == "\\":
                self.i += 1
                out.append(self._read_escape())
            elif c == "`":
                self.i += 1
                return _SKIP if has_sub else "".join(out)
            elif c == "$" and self.i + 1 < n and s[self.i + 1] == "{":
                has_sub = True
                # consume the substitution, balancing braces
                self.i += 2
                depth = 1
                while self.i < n and depth > 0:
                    d = s[self.i]
                    if d == "{":
                        depth += 1
                    elif d == "}":
                        depth -= 1
                    elif d in "\"'`":
                        self._skip_string_like(d)
                        continue
                    self.i += 1
            else:
                out.append(c)
                self.i += 1
        return _SKIP if has_sub else "".join(out)

    def _skip_string_like(self, quote: str) -> None:
        """Advance past a string/template starting at the opening quote char."""
        s, n = self.s, self.n
        self.i += 1
        while self.i < n:
            c = s[self.i]
            if c == "\\":
                self.i += 2
                continue
            if c == quote:
                self.i += 1
                return
            self.i += 1

    def _read_ident(self) -> str:
        s, n = self.s, self.n
        start = self.i
        while self.i < n and s[self.i] in _IDENT_PART:
            self.i += 1
        return s[start:self.i]

    # -- value parsing ------------------------------------------------------ #

    def _skip_value(self) -> None:
        """Consume a non-object, non-string value up to the next top-level ',' or
        '}' (respecting nested brackets/strings/comments)."""
        s, n = self.s, self.n
        depth = 0
        while self.i < n:
            self._skip_trivia()
            if self.i >= n:
                return
            c = s[self.i]
            if depth == 0 and c in ",}":
                return
            if c in "([{":
                depth += 1
                self.i += 1
            elif c in ")]}":
                depth -= 1
                self.i += 1
            elif c in "\"'`":
                self._skip_string_like(c)
            else:
                self.i += 1

    def read_value(self) -> Union[str, ValueTree, object]:
        """Parse a value: string, object, or _SKIP for anything else."""
        self._skip_trivia()
        if self.i >= self.n:
            return _SKIP
        c = self.s[self.i]
        if c in "\"'":
            return self._read_string()
        if c == "`":
            return self._read_template()
        if c == "{":
            return self.read_object()
        self._skip_value()
        return _SKIP

    def read_object(self) -> ValueTree:
        """Parse an object literal starting at '{'. Non-string leaves are skipped."""
        s, n = self.s, self.n
        out: ValueTree = {}
        assert s[self.i] == "{"
        self.i += 1
        while self.i < n:
            self._skip_trivia()
            if self.i >= n:
                break
            c = s[self.i]
            if c == "}":
                self.i += 1
                break
            if c == ",":
                self.i += 1
                continue
            # spread / computed keys we can't handle → skip to next comma
            if c == ".":
                self._skip_value()
                continue
            # read key
            if c in "\"'":
                key = self._read_string()
            elif c == "[":
                # computed key — unsupported, skip whole entry
                self._skip_value()
                continue
            elif c in _IDENT_START or c.isdigit():
                key = self._read_ident()
            else:
                self.i += 1
                continue
            self._skip_trivia()
            # method shorthand or something unexpected → skip
            if self.i >= n or s[self.i] != ":":
                self._skip_value()
                continue
            self.i += 1  # ':'
            value = self.read_value()
            if value is not _SKIP:
                out[key] = value  # type: ignore[assignment]
        return out


def _find_export_object(text: str, export_name: Optional[str] = None) -> Optional[ValueTree]:
    """Find ``export const <name> = <object>`` and return its value tree.

    If ``export_name`` is given, prefer that binding; otherwise the first
    exported const object wins.
    """
    fallback: Optional[ValueTree] = None
    idx = 0
    length = len(text)
    while True:
        pos = text.find("export", idx)
        if pos == -1:
            break
        idx = pos + 6
        scan = _Scanner(text)
        scan.i = idx
        scan._skip_trivia()
        # expect 'const'
        if not text.startswith("const", scan.i):
            continue
        scan.i += 5
        scan._skip_trivia()
        if scan.i >= length or text[scan.i] not in _IDENT_START:
            continue
        name = scan._read_ident()
        scan._skip_trivia()
        if scan.i >= length or text[scan.i] != "=":
            continue
        scan.i += 1
        scan._skip_trivia()
        # unwrap parens then find object; also allow `as`/`satisfies` after object
        if scan.i < length and text[scan.i] == "(":
            scan.i += 1
            scan._skip_trivia()
        if scan.i >= length or text[scan.i] != "{":
            continue
        tree = scan.read_object()
        if export_name is not None and name == export_name:
            return tree
        if fallback is None:
            fallback = tree
    return fallback


def read_namespace_object(file_path: str, export_name: Optional[str] = None) -> Optional[ValueTree]:
    try:
        with open(file_path, "r", encoding="utf-8") as fh:
            text = fh.read()
    except OSError:
        return None
    if text and text[0] == "﻿":
        text = text[1:]
    return _find_export_object(text, export_name)


# --------------------------------------------------------------------------- #
# Flatten / structure helpers                                                  #
# --------------------------------------------------------------------------- #

def flatten(tree: ValueTree, prefix: str = "") -> List[Tuple[str, str]]:
    """Flatten a value tree to ordered (dotted-key, value) pairs."""
    out: List[Tuple[str, str]] = []
    for k, v in tree.items():
        key = f"{prefix}.{k}" if prefix else k
        if isinstance(v, str):
            out.append((key, v))
        else:
            out.extend(flatten(v, key))
    return out


# --------------------------------------------------------------------------- #
# Namespace order from index.ts                                                #
# --------------------------------------------------------------------------- #

def _parse_index_order(index_path: str) -> Optional[List[Tuple[str, str]]]:
    """Parse a locale ``index.ts`` to learn namespace order + each source file.

    Returns a list of (export_name, module_basename), or None if unparseable.
    """
    try:
        with open(index_path, "r", encoding="utf-8") as fh:
            text = fh.read()
    except OSError:
        return None
    if text and text[0] == "﻿":
        text = text[1:]

    import re

    # local import name -> module basename
    import_module: Dict[str, str] = {}
    for m in re.finditer(
        r"import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*[\"']\.\/([A-Za-z0-9_\-]+)[\"']",
        text,
    ):
        names, module = m.group(1), m.group(2)
        for raw in names.split(","):
            name = raw.strip().split(" as ")[-1].strip()
            if name:
                import_module[name] = module

    # Order = property order of the first exported const object.
    tree_names: List[str] = []
    obj = _find_export_object_props(text)
    if obj is not None:
        tree_names = obj

    if not tree_names:
        return None
    refs: List[Tuple[str, str]] = []
    for name in tree_names:
        module = import_module.get(name, name)
        refs.append((name, module))
    return refs


def _find_export_object_props(text: str) -> Optional[List[str]]:
    """Return the property-name order of the first exported const object,
    including shorthand properties (which the value scanner would drop)."""
    idx = 0
    length = len(text)
    while True:
        pos = text.find("export", idx)
        if pos == -1:
            return None
        idx = pos + 6
        scan = _Scanner(text)
        scan.i = idx
        scan._skip_trivia()
        if not text.startswith("const", scan.i):
            continue
        scan.i += 5
        scan._skip_trivia()
        if scan.i >= length or text[scan.i] not in _IDENT_START:
            continue
        scan._read_ident()
        scan._skip_trivia()
        if scan.i >= length or text[scan.i] != "=":
            continue
        scan.i += 1
        scan._skip_trivia()
        if scan.i < length and text[scan.i] == "(":
            scan.i += 1
            scan._skip_trivia()
        if scan.i >= length or text[scan.i] != "{":
            continue
        return _read_object_keys(scan)


def _read_object_keys(scan: _Scanner) -> List[str]:
    """Read only the top-level key order of an object literal (handles shorthand)."""
    s, n = scan.s, scan.n
    keys: List[str] = []
    scan.i += 1  # '{'
    while scan.i < n:
        scan._skip_trivia()
        if scan.i >= n:
            break
        c = s[scan.i]
        if c == "}":
            scan.i += 1
            break
        if c == ",":
            scan.i += 1
            continue
        if c in "\"'":
            key = scan._read_string()
        elif c in _IDENT_START or c.isdigit():
            key = scan._read_ident()
        else:
            scan.i += 1
            continue
        scan._skip_trivia()
        if scan.i < n and s[scan.i] == ":":
            scan.i += 1
            val = scan.read_value()  # consume the value
            keys.append(key)
        else:
            # shorthand property
            keys.append(key)
    return keys


def _list_locales(catalog_path: str) -> List[str]:
    """List locale sub-folders that actually contain namespace .ts files."""
    try:
        entries = os.listdir(catalog_path)
    except OSError:
        return []
    dirs = [
        e for e in entries
        if not e.startswith(".")
        and e != "node_modules"
        and os.path.isdir(os.path.join(catalog_path, e))
    ]
    locales = []
    for code in dirs:
        d = os.path.join(catalog_path, code)
        try:
            if any(f.endswith(".ts") and f != "index.ts" for f in os.listdir(d)):
                locales.append(code)
        except OSError:
            continue
    return locales


def _detect_source_locale(catalog_path: str, locales: List[str]) -> str:
    """types.ts `typeof <x>` import → that locale; else "en"; else first."""
    import re

    types_path = os.path.join(catalog_path, "types.ts")
    try:
        with open(types_path, "r", encoding="utf-8") as fh:
            text = fh.read()
        m = re.search(r"typeof\s+([A-Za-z0-9_$]+)", text)
        if m:
            ident = m.group(1)
            im = re.search(
                r"import\s*\{[^}]*\b" + re.escape(ident) + r"\b[^}]*\}\s*from\s*[\"']\.\/([A-Za-z0-9_\-]+)[\"']",
                text,
            )
            if im and im.group(1) in locales:
                return im.group(1)
            if ident in locales:
                return ident
    except OSError:
        pass
    if "en" in locales:
        return "en"
    return locales[0]


def _fallback_namespaces(locale_dir: str) -> List[Tuple[str, str]]:
    """Every *.ts except index.ts, alphabetical; (name, module) with name==module."""
    try:
        files = os.listdir(locale_dir)
    except OSError:
        return []
    bases = sorted(f[:-3] for f in files if f.endswith(".ts") and f != "index.ts")
    return [(b, b) for b in bases]


def _namespace_refs(catalog_path: str, source_locale: str) -> List[Tuple[str, str]]:
    source_dir = os.path.join(catalog_path, source_locale)
    refs = _parse_index_order(os.path.join(source_dir, "index.ts"))
    if refs:
        return refs
    return _fallback_namespaces(source_dir)


# --------------------------------------------------------------------------- #
# Load                                                                         #
# --------------------------------------------------------------------------- #

def load_project(project_path: str) -> dict:
    """Load and validate a project's catalog for the frontend."""
    catalog_path = os.path.join(project_path, CATALOG_REL)
    if not os.path.isdir(catalog_path):
        return {
            "ok": False,
            "reason": "not-narraleaf",
            "message": "Catalog folder not found.",
            "path": catalog_path,
        }

    locale_codes = _list_locales(catalog_path)
    if not locale_codes:
        return {
            "ok": False,
            "reason": "no-locales",
            "message": "No locale folders found in catalog.",
            "path": catalog_path,
        }

    source_locale = _detect_source_locale(catalog_path, locale_codes)
    refs = _namespace_refs(catalog_path, source_locale)

    # Source structure (order-preserving).
    source_dir = os.path.join(catalog_path, source_locale)
    namespaces: List[dict] = []
    for name, module in refs:
        fp = os.path.join(source_dir, f"{module}.ts")
        if not os.path.exists(fp):
            continue
        tree = read_namespace_object(fp, name)
        if tree is None:
            tree = read_namespace_object(fp)
        if not tree:
            continue
        leaves = [{"key": k, "source": v} for k, v in flatten(tree)]
        if leaves:
            namespaces.append({"name": name, "leaves": leaves})

    if not namespaces:
        return {
            "ok": False,
            "reason": "not-narraleaf",
            "message": "No translatable keys in source locale.",
            "path": catalog_path,
        }

    # Existing translations for every non-source locale.
    translations: Dict[str, Dict[str, Dict[str, str]]] = {}
    for code in locale_codes:
        if code == source_locale:
            continue
        d = os.path.join(catalog_path, code)
        per_ns: Dict[str, Dict[str, str]] = {}
        for name, module in refs:
            fp = os.path.join(d, f"{module}.ts")
            if not os.path.exists(fp):
                continue
            tree = read_namespace_object(fp, name)
            if tree is None:
                tree = read_namespace_object(fp)
            if not tree:
                continue
            per_ns[name] = {k: v for k, v in flatten(tree)}
        translations[code] = per_ns

    locales = [
        {"code": code, "label": format_locale_label(code), "source": code == source_locale}
        for code in locale_codes
    ]
    locales.sort(key=lambda l: (0 if l["source"] else 1, l["code"]))

    return {
        "ok": True,
        "projectPath": project_path,
        "catalogPath": catalog_path,
        "sourceLocale": source_locale,
        "locales": locales,
        "namespaces": namespaces,
        "translations": translations,
    }


# --------------------------------------------------------------------------- #
# Serialization                                                                #
# --------------------------------------------------------------------------- #

INDENT = "    "


def _prop_key(name: str) -> str:
    """Bare identifier when valid, else a quoted key."""
    import re

    if re.match(r"^[A-Za-z_$][A-Za-z0-9_$]*$", name):
        return name
    return json.dumps(name, ensure_ascii=False)


def _ts_string(value: str) -> str:
    """A valid double-quoted TS string literal, keeping non-ASCII literal.

    Matches JS ``JSON.stringify`` for these values (escapes ``"`` and ``\\`` and
    control chars; leaves unicode as-is)."""
    return json.dumps(value, ensure_ascii=False)


def _build_tree(keys: List[str]) -> dict:
    """Build a nested dict of ``{part: subtree | {"__leaf__": fullkey}}``."""
    root: dict = {}
    for key in keys:
        parts = key.split(".")
        cursor = root
        for i, part in enumerate(parts):
            if i == len(parts) - 1:
                cursor[part] = {"__leaf__": key}
            else:
                nxt = cursor.get(part)
                if not isinstance(nxt, dict) or "__leaf__" in nxt:
                    nxt = {}
                    cursor[part] = nxt
                cursor = nxt
    return root


def _emit_object(tree: dict, values: Dict[str, str], depth: int) -> Optional[str]:
    content_pad = INDENT * depth
    close_pad = INDENT * (depth - 1)
    lines: List[str] = []
    for name, node in tree.items():
        if isinstance(node, dict) and "__leaf__" in node:
            v = values.get(node["__leaf__"])
            if v is None or v == "":
                continue
            lines.append(f"{content_pad}{_prop_key(name)}: {_ts_string(v)},")
        else:
            inner = _emit_object(node, values, depth + 1)
            if inner is None:
                continue
            lines.append(f"{content_pad}{_prop_key(name)}: {inner},")
    if not lines:
        return None
    return "{\n" + "\n".join(lines) + f"\n{close_pad}}}"


def _serialize_namespace_file(name: str, ordered_keys: List[str], values: Dict[str, str]) -> str:
    body = _emit_object(_build_tree(ordered_keys), values, 1) or "{}"
    return (
        'import type { LocaleNamespace } from "../types";\n\n'
        f"export const {name} = {body} satisfies LocaleNamespace<{json.dumps(name)}>;\n"
    )


def _leading_block_comment(file_path: str) -> Optional[str]:
    import re

    try:
        with open(file_path, "r", encoding="utf-8") as fh:
            text = fh.read()
    except OSError:
        return None
    m = re.match(r"^﻿?\s*(/\*[\s\S]*?\*/)", text)
    return m.group(1) if m else None


def _existing_export_name(file_path: str) -> Optional[str]:
    import re

    try:
        with open(file_path, "r", encoding="utf-8") as fh:
            text = fh.read()
    except OSError:
        return None
    m = re.search(r"export\s+const\s+([A-Za-z0-9_$]+)\s*=", text)
    return m.group(1) if m else None


def _sanitize_ident(code: str) -> str:
    import re

    ident = re.sub(r"[^A-Za-z0-9_$]", "_", code)
    if re.match(r"^[0-9]", ident):
        ident = "_" + ident
    return ident or "locale"


def _serialize_index_file(index_path: str, export_name: str, refs: List[Tuple[str, str]]) -> str:
    header = _leading_block_comment(index_path) or (
        "/**\n"
        " * Locale catalog index. Managed by the NarraLeaf-Studio i18n tool.\n"
        " * Untranslated namespaces are omitted and fall back to the source locale.\n"
        " */"
    )
    imports = "\n".join(f'import {{ {name} }} from "./{module}";' for name, module in refs)
    type_import = 'import type { LocaleMessages } from "../types";'
    entries = "\n".join(f"{INDENT}{name}," for name, _ in refs)
    parts = [header, imports, type_import + "\n"]
    if not imports:
        parts = [header, type_import + "\n"]
    return "\n".join(parts) + f"\nexport const {export_name} = {{\n{entries}\n}} satisfies LocaleMessages;\n"


def save_locale(project_path: str, locale: str, values: Dict[str, Dict[str, str]]) -> dict:
    """Persist a target locale.

    Regenerates each namespace file with at least one non-empty value (in source
    key order), removes ones that became fully empty, and rewrites the locale
    ``index.ts`` to match. The source locale is refused.
    """
    catalog_path = os.path.join(project_path, CATALOG_REL)
    if not os.path.isdir(catalog_path):
        return {"ok": False, "error": "Catalog folder no longer exists."}

    source_locale = _detect_source_locale(catalog_path, _list_locales(catalog_path))
    if locale == source_locale:
        return {"ok": False, "error": f'Refusing to overwrite the source locale "{locale}".'}

    refs = _namespace_refs(catalog_path, source_locale)
    source_dir = os.path.join(catalog_path, source_locale)
    locale_dir = os.path.join(catalog_path, locale)
    os.makedirs(locale_dir, exist_ok=True)

    written: List[str] = []
    included: List[Tuple[str, str]] = []

    try:
        for name, module in refs:
            ns_values = values.get(name, {}) or {}

            # Source key order (falls back to whatever the values map provides).
            src_fp = os.path.join(source_dir, f"{module}.ts")
            src_tree = None
            if os.path.exists(src_fp):
                src_tree = read_namespace_object(src_fp, name)
                if src_tree is None:
                    src_tree = read_namespace_object(src_fp)
            ordered_keys = [k for k, _ in flatten(src_tree)] if src_tree else list(ns_values.keys())
            for k in ns_values.keys():
                if k not in ordered_keys:
                    ordered_keys.append(k)

            kept = [k for k in ordered_keys if ns_values.get(k) not in (None, "")]

            target_fp = os.path.join(locale_dir, f"{module}.ts")
            if not kept:
                if os.path.exists(target_fp):
                    os.remove(target_fp)
                    written.append(f"{target_fp} (removed)")
                continue

            with open(target_fp, "w", encoding="utf-8") as fh:
                fh.write(_serialize_namespace_file(name, kept, ns_values))
            written.append(target_fp)
            included.append((name, module))

        index_path = os.path.join(locale_dir, "index.ts")
        export_name = _existing_export_name(index_path) or _sanitize_ident(locale)
        # Build the content (which reads the current index.ts for its leading
        # comment) *before* opening the file for write — opening with "w"
        # truncates it first, which would otherwise wipe the comment we preserve.
        index_content = _serialize_index_file(index_path, export_name, included)
        with open(index_path, "w", encoding="utf-8") as fh:
            fh.write(index_content)
        written.append(index_path)
    except OSError as err:
        return {"ok": False, "error": str(err)}

    return {"ok": True, "writtenFiles": written}

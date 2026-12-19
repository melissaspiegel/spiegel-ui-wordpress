#!/usr/bin/env python3
"""Generate Gutenberg inspectors from the installed MDUI API.

Place in spiegel-theme/scripts/. Dry-run by default; --apply writes files.
This generates HTML attribute controls, not arbitrary JS/event/slot adapters.
"""
import argparse
import html
import json
import re
import shutil
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))

def plain(value):
    """Normalize help text without stripping code examples."""

    if isinstance(value, dict):
        value = value.get("value", "")

    text = str(value or "")

    # Preserve inline code containing HTML tags.
    code_examples = []

    def preserve_code(match):
        code_examples.append(match.group(1))
        return f"SPIEGEL_CODE_{len(code_examples) - 1}_END"

    text = re.sub(r"`([^`]+)`", preserve_code, text)

    # Preserve paragraph and list boundaries.
    text = re.sub(r"</?(?:p|ul|ol|li|br)\b[^>]*>", "\n", text)

    # Remove actual HTML formatting.
    text = re.sub(r"<[^>]*>", "", text)
    text = html.unescape(text)

    # Restore code examples as plain text.
    for index, example in enumerate(code_examples):
        text = text.replace(
            f"SPIEGEL_CODE_{index}_END",
            example
        )

    # Normalize Markdown formatting.
    text = text.replace("**", "")
    text = re.sub(r"(?m)^\s*[*-]\s+", "• ", text)

    return text.strip()

def read_docs(path):
    """Optional English API table fallback from the supplied Markdown docs."""
    if not path:
        return {}
    result = {}
    source = path.read_text(encoding="utf-8")
    sections = re.split(r"^## (mdui-[\w-]+) API\s*$", source, flags=re.M)
    for i in range(1, len(sections), 2):
        tag, body = sections[i:i+2]
        body = body.split("### Properties", 1)
        if len(body) != 2:
            continue
        table = body[1].split("</table>", 1)[0]
        for row in re.findall(r"<tr>(.*?)</tr>", table, re.S):
            cells = re.findall(r"<td[^>]*>(.*?)</td>", row, re.S)
            if len(cells) == 6:
                name = plain(cells[0])
                if re.fullmatch(r"[a-z][a-z0-9-]*", name):
                    result[(tag, name)] = plain(cells[5])
    return result


def load_overrides(path):
    """Keep project-specific editor rules outside the generator."""
    if not path.is_file():
        print(f"No override configuration at {path}; using generic controls.")
        return {}
    data = read_json(path)
    if data.get("schemaVersion") != 1:
        raise SystemExit("Unsupported MDUI override schemaVersion.")
    print(f"Loaded MDUI overrides: {path}")
    return data


def apply_overrides(fields, overrides, tag):
    """Decorate existing field metadata without changing stored block keys."""
    common = overrides.get("defaults", {}).get("fields", {})
    component = overrides.get("components", {}).get(tag, {})
    specific = component.get("fields", {})
    names = {f["name"] for f in fields}
    allowed = {"label", "help", "placeholder", "hidden", "kind", "options", "visibleWhen"}
    for field in fields:
        settings = {**common.get(field["name"], {}), **specific.get(field["name"], {})}
        for key, value in settings.items():
            if key not in allowed:
                raise SystemExit(f"{tag}: unsupported field override {key}")
            field[key] = value
        if field["kind"] not in {"text", "number", "select", "boolean"}:
            raise SystemExit(f"{tag}: invalid control type {field['kind']}")
        for condition in field.get("visibleWhen", []):
            if condition.get("operator") not in {"empty", "notEmpty", "equals", "notEquals"}:
                raise SystemExit(f"{tag}: unsupported conditional operator")
            if condition.get("field") not in names:
                print(f"Warning: {tag} condition refers to unavailable field {condition.get('field')}")
    groups = component.get("groups", [])
    ids = [g["id"] for g in groups]
    if len(ids) != len(set(ids)):
        raise SystemExit(f"{tag}: duplicate group IDs")
    return groups


def classify(attr, english):
    type_text = re.sub(r"/\*.*?\*/", "", attr.get("type", {}).get("text", ""), flags=re.S).strip()
    literals = list(dict.fromkeys(re.findall(r"""['"]([^'"]+)['"]""", type_text)))
    remainder = re.sub(r"""['"][^'"]+['"]""", "", type_text)
    remainder = re.sub(r"\b(?:undefined|null)\b|[|\s]", "", remainder)
    cleaned = re.sub(r"\s|\||\b(?:undefined|null)\b", "", type_text)
    if cleaned == "boolean":
        kind = "boolean"
    elif literals and not remainder:
        kind = "select"
    elif cleaned == "number":
        kind = "number"
    else:
        kind = "text"
    raw_default = attr.get("default", "")
    default = str(raw_default).strip().strip("'\"")
    if default in ("undefined", "null"):
        default = ""
    if kind == "select" and default not in literals:
        default = ""
    if kind == "boolean" and default not in ("true", "false"):
        default = "false"
    return dict(kind=kind, options=literals if kind == "select" else [], default=default,
                help=english, type=type_text)


RUNTIME = r"""
(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = wp.components;
    const config = __CONFIG__;

    function renderProps(attributes) {
        const props = {};
        for (const field of config.fields) {
            let value = attributes[field.key];
            if (value == null || value === '') continue;
            // Do not allow executable schemes in custom-element URL attributes.
            if (/^(href|src|formaction)$/i.test(field.name) &&
                /^(javascript|vbscript|data):/i.test(String(value).replace(/[\s\u0000-\u001f]/g, ''))) continue;
            props[field.name] = String(value);
        }
        return props;
    }

    function effectiveValue(field, attrs) {
        const current = attrs[field.key] ?? '';
        return current === '' ? (field.default || '') : String(current);
    }

    function visible(field, attrs) {
        if (field.hidden) return false;
        return (field.visibleWhen || []).every(rule => {
            const source = config.fields.find(candidate => candidate.name === rule.field);
            if (!source) return false;
            const value = effectiveValue(source, attrs);
            switch (rule.operator) {
                case 'empty': return value.trim() === '';
                case 'notEmpty': return value.trim() !== '';
                case 'equals': return value === String(rule.value);
                case 'notEquals': return value !== String(rule.value);
                default: return false;
            }
        });
    }

    function propertyPanels(attrs, setAttributes) {
        const seen = new Set();
        const panels = [];
        const fields = config.fields.filter(field => visible(field, attrs));
        for (const group of config.groups || []) {
            const children = (group.fields || [])
                .map(name => fields.find(field => field.name === name))
                .filter(field => field && !seen.has(field.name))
                .map(field => {
                    seen.add(field.name);
                    return control(field, attrs, setAttributes);
                });
            if (children.length) {
                panels.push(el(PanelBody, {
                    key: group.id, title: group.title, initialOpen: !!group.initialOpen
                }, ...children));
            }
        }
        const ungrouped = fields.filter(field => !seen.has(field.name));
        if (ungrouped.length) {
            panels.push(el(PanelBody, {
                key: 'ungrouped',
                title: (config.groups || []).length ? 'Other MDUI attributes' : 'MDUI attributes',
                initialOpen: !(config.groups || []).length
            }, ...ungrouped.map(field => control(field, attrs, setAttributes))));
        }
        return panels;
    }

    function control(field, attrs, setAttributes) {
        const current = attrs[field.key] ?? '';
        const effective = current === '' ? field.default : current;
        const change = (value) => setAttributes({ [field.key]: String(value) });
        const common = {
            key: field.key,
            label: field.label || field.name,
            help: field.help
    ? el(
        'span',
        { style: { whiteSpace: 'pre-line' } },
        field.help
      )
    : field.type || undefined
        };
        if (field.kind === 'boolean') {
            return el(ToggleControl, {
                ...common,
                checked: effective === 'true',
                onChange: change
            });
        }
        if (field.kind === 'select') {
            return el(SelectControl, {
                ...common,
                value: current,
                options: [
                    { label: field.default ? 'Default (' + field.default + ')' : 'Default', value: '' },
                    ...field.options.map(value => ({ label: value, value }))
                ],
                onChange: change
            });
        }
        return el(TextControl, {
            ...common,
            type: field.kind === 'number' ? 'number' : 'text',
            value: current,
            placeholder: field.placeholder || field.default || undefined,
            onChange: change
        });
    }

    registerBlockType(config.name, {
        title: config.title,
        category: 'spiegel-ui',
        attributes: config.attributes,

        edit({ attributes, setAttributes }) {
            const blockProps = useBlockProps();
            const panels = propertyPanels(attributes, setAttributes);
            return el(Fragment, null,
                el(InspectorControls, null,
                    el(PanelBody, { title: 'Content', initialOpen: true },
                        el(TextControl, {
                            label: 'Text content',
                            value: attributes.label || '',
                            onChange: value => setAttributes({ label: value }),
                            help: 'For components accepting plain default-slot text.'
                        })
                    ),
                    ...panels,
                    el(PanelBody, { title: 'Additional API', initialOpen: false },
                        el('p', null, 'Named slots, compound children, methods and events require component-specific adapters.'),
                        el('p', null, 'Slots: ' + (config.slots.join(', ') || 'None documented')),
                        el('p', null, 'Events: ' + (config.events.join(', ') || 'None documented'))
                    )
                ),
                el('div', { ...blockProps, onClickCapture: e => e.preventDefault(), onSubmitCapture: e => e.preventDefault() },
                    el('div', { style: {fontSize:'12px', minHeight:'18px'} }, config.title),
                    el(config.tag, renderProps(attributes), attributes.label)
                )
            );
        },

        save({ attributes }) {
            return el('div', useBlockProps.save(),
                el(config.tag, renderProps(attributes), attributes.label)
            );
        }
    });
})();
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true", help="Write generated files and enable all discovered blocks")
    parser.add_argument("--docs", type=Path, help="Optional MDUI English documentation Markdown file")
    parser.add_argument("--overrides", type=Path, default=ROOT / "config/mdui-overrides.json", help="Path to Inspector override JSON")
    args = parser.parse_args()
    overrides = load_overrides(args.overrides)
    mdui = ROOT / "node_modules/mdui"
    manifest = read_json(mdui / "custom-elements.json")
    english_file = mdui / "html-data.en.json"
    english = read_json(english_file) if english_file.exists() else {}
    english_attrs = {(tag["name"], attr["name"]): plain(attr.get("description"))
                     for tag in english.get("tags", []) for attr in tag.get("attributes", [])}
    docs = read_docs(args.docs)

    declarations = {}
    for module in manifest.get("modules", []):
        for declaration in module.get("declarations", []):
            tag = declaration.get("tagName", "")
            if re.fullmatch(r"mdui-[a-z0-9-]+", tag) and (mdui / "components" / (tag[5:] + ".js")).is_file():
                declarations[tag] = declaration
    if not declarations:
        raise SystemExit("No MDUI component declarations found; no files changed.")

    backup = Path(tempfile.mkdtemp(prefix="spiegel-mdui-backup-")) if args.apply else None
    imports = []
    total = 0
    translated = 0

    def write(path, data):
        if backup is None:
            return
        if path.exists():
            dest = backup / path.relative_to(ROOT)
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(path, dest)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(data, encoding="utf-8")

    for tag, declaration in sorted(declarations.items()):
        slug = tag[5:]
        name = "spiegel/" + tag
        directory = ROOT / "blocks" / slug
        title = "MDUI " + slug.replace("-", " ").title()
        metadata_path = directory / "block.json"
        metadata = read_json(metadata_path) if metadata_path.exists() else {}
        if metadata and metadata.get("name") != name:
            raise SystemExit(f"Unexpected block name in {metadata_path}.")
        # Keep the original label and initial variants for the three v1 blocks.
        legacy = {"button": ("Click me", "filled"), "card": ("Card content", "outlined")}
        label, variant = legacy.get(slug, ("", ""))
        fields = []
        attrs = {"label": {"type": "string", "default": label}}
        seen = set()
        readonly = {member.get("attribute") for member in declaration.get("members", []) if member.get("readonly")}
        for attribute in declaration.get("attributes", []):
            attr_name = attribute.get("name", "")
            if not re.fullmatch(r"[a-z][a-z0-9-]*", attr_name) or attr_name in seen or attr_name in readonly:
                continue
            # Avoid executable handler attributes and internal React/style properties.
            if attr_name.startswith("on") or attr_name in {"style", "class", "slot", "key", "ref"}:
                continue
            seen.add(attr_name)
            help_text = english_attrs.get((tag, attr_name)) or docs.get((tag, attr_name), "")
            translated += bool(help_text)
            field = classify(attribute, help_text)
            field.update(name=attr_name, key="mdui_" + attr_name.replace("-", "_"))
            attrs[field["key"]] = {"type": "string", "default": variant if attr_name == "variant" else ""}
            fields.append(field)
        groups = apply_overrides(fields, overrides, tag)
        metadata.update({
            "$schema": "https://schemas.wp.org/trunk/block.json",
            "apiVersion": 3,
            "name": name, "version": "0.2.0", "title": title,
            "category": "spiegel-ui", "icon": metadata.get("icon", "screenoptions"),
            "description": f"{title} web component.",
            "attributes": attrs,
            "supports": {**metadata.get("supports", {}), "html": False},
            "editorScript": "file:./editor.js"
        })
        config = {"name": name, "title": title, "tag": tag, "attributes": attrs, "fields": fields, "groups": groups,
                  "slots": [s.get("name") or "(default)" for s in declaration.get("slots", [])],
                  "events": [e["name"] for e in declaration.get("events", []) if e.get("name")]}
        write(metadata_path, json.dumps(metadata, indent=2, ensure_ascii=False) + "\n")
        write(directory / "editor.js", RUNTIME.replace("__CONFIG__", json.dumps(config, ensure_ascii=False)))
        write(directory / "editor.asset.php", "<?php\nreturn ['dependencies' => ['wp-blocks','wp-element','wp-block-editor','wp-components'], 'version' => '0.2.0'];\n")
        write(directory / ".ready", "")
        imports.append(f"import 'mdui/components/{slug}.js';")
        total += len(fields)
        print(f"{tag}: {len(fields)} attribute controls")

    write(ROOT / "src/generated/mdui-components.ts", "// Generated by upgrade_mdui_blocks.py\n" + "\n".join(imports) + "\n")
    print(f"{'Generated' if args.apply else 'Would generate'} {len(declarations)} blocks, {total} controls, {translated} with English help.")
    if backup:
        print(f"Previous files backed up to {backup}")
    else:
        print("Dry run: no files changed. Use --apply to regenerate.")


if __name__ == "__main__":
    main()

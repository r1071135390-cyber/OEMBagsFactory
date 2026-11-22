"""
Build the Excel deliverable for the OEMBagsFactory product restructure.

Reads the three JSON files produced by build.mjs and writes a four-sheet
workbook that the team can filter, review and hand to the CMS team.

    python scripts/seo-master/make_excel.py

Sheets:
    1. SEO主数据表      one row per product, the 18 fields from the brief
    2. 新分类体系        the new two-level axis with live product counts
    3. 旧新分类映射      old flat category -> new axis distribution
    4. 下架与复核清单    products to retire or merge, for manual review
"""

import json
import os
from collections import Counter

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DATA = os.path.join(ROOT, "data")
OUT = os.path.join(ROOT, ".trae", "documents", "OEMBagsFactory-产品SEO主数据表.xlsx")

BRAND = "0B4F9E"
HEAD_FILL = PatternFill("solid", fgColor=BRAND)
HEAD_FONT = Font(color="FFFFFF", bold=True, size=10)
TITLE_FONT = Font(bold=True, size=14, color=BRAND)
NOTE_FONT = Font(italic=True, size=9, color="666666")
CELL_FONT = Font(size=10)
THIN = Side(style="thin", color="D9D9D9")
BORDER = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)

RETIRE_FILL = PatternFill("solid", fgColor="FCE4E4")
MERGE_FILL = PatternFill("solid", fgColor="FFF3D6")
MAIN_FILL = PatternFill("solid", fgColor="EEF3FA")


def load(name):
    with open(os.path.join(DATA, name), encoding="utf-8") as handle:
        return json.load(handle)


def style_header(ws, row=1, columns=1):
    for cell in ws[row][:columns]:
        cell.fill = HEAD_FILL
        cell.font = HEAD_FONT
        cell.alignment = Alignment(vertical="center", horizontal="center", wrap_text=True)
        cell.border = BORDER
    ws.row_dimensions[row].height = 30
    ws.freeze_panes = ws.cell(row=row + 1, column=1)


def set_widths(ws, widths):
    for index, width in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(index)].width = width


def write_rows(ws, headers, rows, start=1):
    for column, header in enumerate(headers, start=1):
        ws.cell(row=start, column=column, value=header)
    style_header(ws, start, len(headers))
    for offset, record in enumerate(rows, start=start + 1):
        for column, header in enumerate(headers, start=1):
            cell = ws.cell(row=offset, column=column, value=record.get(header, ""))
            cell.font = CELL_FONT
            cell.border = BORDER
            cell.alignment = Alignment(vertical="top", wrap_text=True)
    ws.auto_filter.ref = (
        f"A{start}:{get_column_letter(len(headers))}{start + len(rows)}"
    )


def main():
    products = load("seo-master.json")
    taxonomy = load("taxonomy.json")
    category_map = load("category-map.json")

    workbook = Workbook()

    # ---------------------------------------------------------------- sheet 1
    ws = workbook.active
    ws.title = "SEO主数据表"
    headers = [
        "Product ID",
        "Current URL",
        "Current Product Name",
        "New Product Name",
        "Main Category",
        "Subcategory",
        "Material",
        "Structure",
        "Main Application",
        "Customization",
        "Primary Keyword",
        "Secondary Keywords",
        "SEO Title",
        "Meta Description",
        "H1",
        "Product Description",
        "Internal Links",
        "Action",
    ]
    field_map = {
        "Product ID": "product_id",
        "Current URL": "current_url",
        "Current Product Name": "current_name",
        "New Product Name": "new_name",
        "Main Category": "main_category",
        "Subcategory": "subcategory",
        "Material": "material",
        "Structure": "structure",
        "Main Application": "application",
        "Customization": "customization",
        "Primary Keyword": "primary_keyword",
        "Secondary Keywords": "secondary_keywords",
        "SEO Title": "seo_title",
        "Meta Description": "meta_description",
        "H1": "h1",
        "Product Description": "description",
        "Internal Links": "internal_links",
        "Action": "action",
    }
    rows = [{label: product.get(key, "") for label, key in field_map.items()} for product in products]
    rows.sort(key=lambda item: (item["Main Category"], item["Subcategory"], item["New Product Name"]))
    write_rows(ws, headers, rows)
    set_widths(ws, [20, 46, 42, 38, 20, 24, 26, 30, 34, 34, 38, 46, 58, 150, 38, 160, 60, 10])
    ws.row_dimensions[1].height = 34

    action_validation = DataValidation(
        type="list",
        formula1='"保留,修改,合并,下架"',
        allow_blank=True,
    )
    ws.add_data_validation(action_validation)
    action_validation.add(f"R2:R{len(rows) + 1}")

    for index, record in enumerate(rows, start=2):
        if record["Action"] == "下架":
            for column in range(1, len(headers) + 1):
                ws.cell(row=index, column=column).fill = RETIRE_FILL
        elif record["Action"] == "合并":
            for column in range(1, len(headers) + 1):
                ws.cell(row=index, column=column).fill = MERGE_FILL

    # ---------------------------------------------------------------- sheet 2
    ws2 = workbook.create_sheet("新分类体系")
    ws2["A1"] = "新两级产品分类体系（11 个一级分类）"
    ws2["A1"].font = TITLE_FONT
    ws2["A2"] = "规则：一个产品只有一个主分类与一个子分类；行业应用（Industries / Solutions）单独建页，不与产品分类混用。"
    ws2["A2"].font = NOTE_FONT
    ws2["A3"] = "建页建议：产品数 ≥ 8 的二级分类值得独立建 SEO 分类页；低于 8 个先作为筛选条件，不单独建页。"
    ws2["A3"].font = NOTE_FONT
    head_row = 5
    headers2 = [
        "一级分类 Main Category",
        "一级描述",
        "一级产品数",
        "二级分类 Subcategory",
        "二级描述",
        "产品数",
        "是否扩展分类",
        "建议独立建页",
        "目标 URL",
    ]
    for column, header in enumerate(headers2, start=1):
        ws2.cell(row=head_row, column=column, value=header)
    style_header(ws2, head_row, len(headers2))
    ws2.freeze_panes = "A6"

    line = head_row + 1
    for main in taxonomy:
        first = line
        for sub in main["subcategories"]:
            ws2.cell(row=line, column=1, value=main["title"])
            ws2.cell(row=line, column=2, value=main["description"])
            ws2.cell(row=line, column=3, value=main["count"])
            ws2.cell(row=line, column=4, value=sub["title"])
            ws2.cell(row=line, column=5, value=sub["description"])
            ws2.cell(row=line, column=6, value=sub["count"])
            ws2.cell(row=line, column=7, value="是" if sub["extension"] else "")
            ws2.cell(row=line, column=8, value="是" if sub["count"] >= 8 else "否（先做筛选）")
            ws2.cell(row=line, column=9, value=f"/products?product={sub['slug']}")
            for column in range(1, len(headers2) + 1):
                cell = ws2.cell(row=line, column=column)
                cell.font = CELL_FONT
                cell.border = BORDER
                cell.alignment = Alignment(vertical="top", wrap_text=True)
            line += 1
        if line > first:
            ws2.merge_cells(start_row=first, start_column=1, end_row=line - 1, end_column=1)
            ws2.merge_cells(start_row=first, start_column=2, end_row=line - 1, end_column=2)
            ws2.merge_cells(start_row=first, start_column=3, end_row=line - 1, end_column=3)
            for column in range(1, 4):
                ws2.cell(row=first, column=column).fill = MAIN_FILL
                ws2.cell(row=first, column=column).font = Font(size=10, bold=True)
                ws2.cell(row=first, column=column).alignment = Alignment(
                    vertical="center", wrap_text=True
                )
    set_widths(ws2, [24, 46, 12, 26, 52, 10, 14, 18, 40])

    # ---------------------------------------------------------------- sheet 3
    ws3 = workbook.create_sheet("旧新分类映射")
    ws3["A1"] = "旧平铺分类 → 新两级分类映射"
    ws3["A1"].font = TITLE_FONT
    ws3["A2"] = "旧的 26 个平铺分类是历史遗留，其中一部分其实是行业应用或袋型，拆分到新轴之后不再作为 URL 主题词使用。"
    ws3["A2"].font = NOTE_FONT
    head_row = 4
    headers3 = [
        "旧分类 Old Category",
        "建议主目标分类",
        "建议主目标一级分类",
        "旧分类产品数",
        "拆分去向（新二级分类及数量）",
        "处理建议",
    ]
    for column, header in enumerate(headers3, start=1):
        ws3.cell(row=head_row, column=column, value=header)
    style_header(ws3, head_row, len(headers3))
    ws3.freeze_panes = "A5"

    line = head_row + 1
    for slug, entry in category_map.items():
        distribution = entry.get("distribution", [])
        total = sum(item["count"] for item in distribution)
        detail = "；".join(
            f'{item["title"]}（{item["main"]}） {item["count"]}' for item in distribution
        )
        if len(distribution) > 1:
            advice = "拆分到多个新分类：保留旧分类页做 301 跳转指向主目标，其余做内链。"
        elif distribution:
            advice = "整类迁移到新分类，旧 URL 做 301，Canonical 指向新分类页。"
        else:
            advice = "旧分类下已无产品，可直接下线该分类页。"
        values = [
            entry.get("label", slug),
            entry.get("primary_target_title", "—"),
            entry.get("main_category", "—"),
            total,
            detail or "—",
            advice,
        ]
        for column, value in enumerate(values, start=1):
            cell = ws3.cell(row=line, column=column, value=value)
            cell.font = CELL_FONT
            cell.border = BORDER
            cell.alignment = Alignment(vertical="top", wrap_text=True)
        line += 1
    set_widths(ws3, [26, 28, 24, 12, 80, 46])

    # ---------------------------------------------------------------- sheet 4
    ws4 = workbook.create_sheet("下架与复核清单")
    ws4["A1"] = "下架 / 合并 / 人工复核清单"
    ws4["A1"].font = TITLE_FONT
    ws4["A2"] = "下架：食品复合软包装（茶叶袋 / 真空食品袋等）不属于自有产品体系，移出主目录，仅保留询价页。"
    ws4["A2"].font = NOTE_FONT
    ws4["A3"] = "合并：同一子分类内标题实质重复的产品，保留排序靠前的一条，其余 301 到保留页。"
    ws4["A3"].font = NOTE_FONT
    head_row = 5
    headers4 = [
        "Product ID",
        "Current URL",
        "Current Product Name",
        "New Product Name",
        "Main Category",
        "Subcategory",
        "Action",
        "合并到 / 处理说明",
        "复核要点",
    ]
    for column, header in enumerate(headers4, start=1):
        ws4.cell(row=head_row, column=column, value=header)
    style_header(ws4, head_row, len(headers4))
    ws4.freeze_panes = "A6"

    flagged = [
        product
        for product in products
        if product.get("action") in ("retire", "merge")
    ]
    flagged.sort(key=lambda item: (item.get("action", ""), item.get("current_url", "")))
    line = head_row + 1
    for product in flagged:
        action = product.get("action", "")
        note = ""
        if action == "merge":
            note = (
                f'合并到 {product.get("merge_target_name", "")} '
                f'({product.get("merge_target", "")})，301 重定向'
            )
        elif action == "retire":
            note = "移出主产品目录：软包装食品袋不在自有生产体系内"
        review = (
            "核对真实材质与尺寸后再上架；软包装品类改走询价流程"
            if action == "retire"
            else "确认两条产品确为重复，并检查图片是否可复用"
        )
        values = [
            product.get("product_id", ""),
            product.get("current_url", ""),
            product.get("current_name", ""),
            product.get("new_name", ""),
            product.get("main_category", ""),
            product.get("subcategory", ""),
            "下架" if action == "retire" else "合并",
            note,
            review,
        ]
        for column, value in enumerate(values, start=1):
            cell = ws4.cell(row=line, column=column, value=value)
            cell.font = CELL_FONT
            cell.border = BORDER
            cell.alignment = Alignment(vertical="top", wrap_text=True)
            cell.fill = RETIRE_FILL if action == "retire" else MERGE_FILL
        line += 1
    set_widths(ws4, [22, 50, 46, 38, 22, 26, 10, 60, 44])

    # ---------------------------------------------------------------- summary
    ws5 = workbook.create_sheet("执行说明", 0)
    counts = Counter(product.get("action", "") for product in products)
    main_counts = Counter(product.get("main_category", "") for product in products)
    lines = [
        ("OEMBagsFactory 产品整理与 SEO 主数据表", TITLE_FONT),
        ("", None),
        ("生成日期", None),
        ("2026-11-22", None),
        ("", None),
        ("产品总数", None),
        (len(products), None),
        ("", None),
        ("操作分布", None),
        (f"修改 {counts.get('revise', 0)} ｜ 合并 {counts.get('merge', 0)} ｜ 下架 {counts.get('retire', 0)}", None),
        ("", None),
        ("主分类分布", None),
    ]
    for main, count in main_counts.most_common():
        lines.append((f"{main} — {count}", None))
    lines += [
        ("", None),
        ("表说明", None),
        ("Sheet1 SEO主数据表：文档第三节要求的 18 个字段，737 行，可直接作为 CMS 导入与改写清单。", None),
        ("Sheet2 新分类体系：11 个一级分类 + 62 个二级分类，附真实产品数与是否值得独立建页的建议。", None),
        ("Sheet3 旧新分类映射：旧 26 个平铺分类的去向，含 301 与 Canonical 处理建议。", None),
        ("Sheet4 下架与复核清单：4 个软包装下架 + 4 个重复产品合并。", None),
        ("", None),
        ("约束（来自优化策略文档）", None),
        ("1. 一个产品只有一个主分类与一个二级分类，其他分类只作为辅助关联标签。", None),
        ("2. 行业应用保留为独立 Industries / Solutions 页面，不与产品分类抢关键词。", None),
        ("3. 保留现有产品详情页 URL，不做无必要的 URL 变更。", None),
        ("4. 描述只写产品自身资料里的材质、结构、场景与定制方式，不虚构防水等级、容量或保温时间。", None),
        ("5. 制造商身份表述需先核实真实工厂数据，未核实前不在页面写具体员工数与厂房面积。", None),
        ("6. 材质作为筛选属性，不把全部材质升级成分类。", None),
    ]
    for index, (value, font) in enumerate(lines, start=1):
        cell = ws5.cell(row=index, column=1, value=value)
        if font:
            cell.font = font
        else:
            cell.font = Font(size=10)
        cell.alignment = Alignment(vertical="top", wrap_text=True)
    ws5.column_dimensions["A"].width = 120

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    workbook.save(OUT)
    print(f"written: {OUT}")
    print(f"rows: {len(products)}")
    print(f"actions: {dict(counts)}")


if __name__ == "__main__":
    main()

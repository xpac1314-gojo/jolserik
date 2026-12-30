# 内容维护

## 机会

portal/data/opportunities.json 管理奖学金、交换和岗位。以 docs/templates/opportunity-draft.json 为结构示例，分配唯一 id 和 slug，以相同 id 关联四语正文。schema 位于 portal/lib/schema.mjs。四语顺序为 kk、zh、ru、en。

1. 录入发布方原文链接、名称、四语摘要、学历、限制与时间。未公布的金额或日期可按 schema 填 null。使用实际公布的时区，只有日历日期时写 YYYY-MM-DD。
2. source.type 描述发布方性质，verification 描述核实结果。核对原公告、适用人群和日期后填写 dates.verified。外籍学生资格不明时将 foreignStudents 填 confirm。
3. 确认公开时设 publicationStatus 为 published 且 verification 为 verified。草稿、撤稿和待核实记录经相同条件从详情、搜索与 Sitemap 中排除。公开仓库的源码可以被任何人访问，只录入适合公开的信息。
4. 岗位、交换和奖学金共用 details 与 facets。按内容填入 materials、steps、notes、duties、hours、timing 及工作方式、周期、语言等字段。详情正文按 portal/data/articles/{语言}/{机会ID}.md 存储。缺少译本会显示提示及可用原文。
5. 执行 pnpm run validate、pnpm run check、pnpm test 和 pnpm build。通过本地预览复核语言、链接、历史状态及目录筛选。

## 指南、资源与工具

- 每篇指南在 portal/data/guides/{语言}/ 使用相同文件名和 slug。frontmatter 保存标题、归属栏目、语言、更新时间及来源链接。二级标题用于生成目录。正文仅写 Markdown。涉及签证、医疗、银行的文章请写明适用人群，并从机构获取个案答复。
- resources.json 按 resources 与 links 分组，channels.json 是招聘与职业服务入口。渠道页不代表某个岗位开放。
- phrasebook.json 的每条记录含稳定 ID、场景、四语文本和关键词。场景、清单阶段和任务分别维护在 scenes.json、stages.json、checklist.json。已发布的任务或常用语请沿用原 ID，以保留读者收藏及勾选状态。
- ui.json 与 fields.json 管理四语界面和字段名称。settings.toml 管理品牌，site.json 管理大学、Telegram 和 Google Forms 链接。只有确定由项目方管理的投稿地址才可启用。建议表单字段为信息类别、标题、来源、说明、可选联系方式。
- 替换正式摄影时使用有授权的 WebP，同时更新桌面图、移动图、分享图及素材说明。V1.0.2 首页使用项目方提供的阿拉木图照片。

## 首发内容与待补充

现有 10 篇生活指南、5 篇语言考试指南，均有四语正文。目录收录 15 条学习资源、20 条机构或官方服务入口和 8 个求职或职业发展渠道。常用语 80 条，每个场景 10 条，任务清单共 15 项。

公开机会收录 Astana IT University 2026–27 奖学金和 KazNU–MDU 交换项目各 1 条，均为已截止档案。首发建议数量尚差 7 条奖学金和 5 条交换项目。招聘栏目尚无同时核实岗位公告、时效和申请条件的具体岗位。维护者可优先补齐当前开放的项目并复核国籍限制。历史公告不会自动生成下一年度记录。

- [Astana IT University 奖学金页面](https://astanait.edu.kz/en/scholarship-foreign)
- [KazNU–MDU 交换公告](https://farabi.university/news/100878?lang=en)
- [哈国立招聘渠道](https://farabi.university/vacancies)
- [哈萨克斯坦电子劳动交易所](https://www.enbek.kz/kk)

Telegram、Google Forms、正式域名及四语母语编辑校对有待项目方提供或确认。
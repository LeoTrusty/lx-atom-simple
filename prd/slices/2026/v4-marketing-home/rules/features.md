# 本期 Feature（v4）

来源：本切片 framing；IA 草稿 `prd/drafts/ui/01-home-content-and-links.md`。  
v1–v3 Feature 继续有效；本期 **新增** US-M1 / US-M2 / US-M3。

编程页 = 现仓 `frontend/app` 的 **`/`（Home 创作页）** 及后续 `/p/[projectId]`；本期 **复用现页代码**，不做过渡壳。

---

### US-M1：公开品牌首页可独立理解产品

**用户故事：** As a 首次访客，I want 在未进入编程页时看到裁剪后的品牌首页，So that 我能判断这是不是我想试的建站产品。

```gherkin
Feature: US-M1 公开品牌首页可独立理解产品
  Background:
    Given 操作者是未要求登录即可访问的公开访客
    And 品牌首页已替换原测试页成为对外入口之一

  Scenario: S-M1.1 首页传达一句话与输入入口
    When 访客打开品牌首页
    Then 可见产品一句话主张
    And 可见 Hero 输入框与可触发进入编程页的提交行动
    But 不把作品展示区表述为访客自己的已发布生产站

  Scenario: S-M1.2 裁剪后仍有能力感知
    When 访客浏览首页主体
    Then 可见「能构建什么」类展示或等价说明
    And 可见轻量信任信号（数字或 Logo 至少一类）
    But 不要求出现对标全站解决方案菜单才能算完成

  Scenario: S-M1.3 缺动态列表时不假成功
    Given 本期未接通发现或模板列表数据源
    When 访客打开首页
    Then 对应区块使用静态内容或隐藏
    But 不出现「已加载列表」却无数据的成功假象
```

---

### US-M2：从官网输入后进入现有编程页

**用户故事：** As a 访客，I want 在首页输入想法后进入现有编程/创作页，So that 我用现成工具继续生成，而不是停在宣传页或另学一套过渡界面。

```gherkin
Feature: US-M2 从官网输入后进入现有编程页
  Background:
    Given 品牌首页 Hero 提供输入框
    And 现有 frontend/app 创作页（/）可用

  Scenario: S-M2.1 有内容则跳转并带上 brief
    Given 访客已在 Hero 输入非空文案
    When 访客提交该输入
    Then 进入现有创作页（/）
    And 创作页可见同一文案作为 brief 草稿
    But 不在品牌首页内完成项目生成

  Scenario: S-M2.2 空内容不假装进入
    Given Hero 输入为空
    When 访客尝试提交
    Then 仍停留在品牌首页或得到需填写的说明
    But 不进入空白假装成功的创作态

  Scenario: S-M2.3 创作页沿用现有行为
    Given 访客已从品牌首页带 brief 到达创作页
    When 访客在创作页继续生成或登录
    Then 行为与现有 Home 页一致
    But 不要求额外过渡页或过渡动效
```

---

### US-M3：薄 About 与诚实页脚

**用户故事：** As a 访客，I want 从页脚到达关于我们并只看到真实可用的链接，So that 我不会点进未开通的半成品导航。

```gherkin
Feature: US-M3 薄 About 与诚实页脚
  Background:
    Given 品牌首页页脚已配置本期范围内链接

  Scenario: S-M3.1 关于我们可达
    When 访客从页脚打开关于我们
    Then 可见团队或产品背景的静态说明
    But 不要求新闻源或 CMS 动态列表

  Scenario: S-M3.2 未做能力不装门面
    When 访客查看顶栏或页脚
    Then 仅看到本期承诺可用的导航项
    But 不出现指向未上线模板或发现墙的伪装入口
```

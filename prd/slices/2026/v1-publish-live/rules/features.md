# 本期 Feature（v1）

来源：`prd/drafts/10-behavior-specs-gherkin.md` 子集。  
**不包含** US-5（提交落库）、US-7（密钥库）。  
额度 Scenario：本期无账本时，S1.4 视为「平台拒绝开工」的同类 Deny，文案可以是暂时无法生成。

---

### US-1：从业务 brief 生成可预览多页站点

**用户故事：** As a 独立创业者，I want 用自然语言描述业务并得到可预览的多页站点，So that 我能当场判断这是否像我的生意。

```gherkin
Feature: US-1 从业务 brief 生成可预览多页站点
  Background:
    Given 操作者是当前工作区的可编辑成员
    And 当前项目类型是 Web
    And 项目尚无已完成的可预览构建 或 用户明确要求重新生成第一版

  Scenario: S1.1 完整 brief 得到合格第一版
    Given brief 包含给谁、提供什么、访客下一步
    When 操作者提交生成请求
    And Agent 主任务成功结束
    Then 预览中至少有两个可导航页面
    And 页面能辨认 brief 中的业务对象与下一步动作
    But 不把预览标记为已对公网上线

  Scenario: S1.2 缺要素则不生成
    Given brief 缺少给谁、提供什么、访客下一步之一
    When 操作者提交生成请求
    Then 产品最多追问三次填空
    And 仍缺要素时不创建假装成功的预览

  Scenario: S1.3 生成失败保留输入
    Given 完整 brief 已提交
    When 生成失败而中止
    Then 操作者仍能看到原 brief
    And 得到可重试或可理解的失败原因
    But 不出现空白成功态预览

  Scenario: S1.4 无法开工则拒绝
    Given 平台当前不允许开始生成
    When 操作者提交生成请求
    Then 请求被拒绝并说明原因
    But 不开始一个会中途默默停住的主任务
```

---

### US-2：对话改同一站点并在预览看到变化

```gherkin
Feature: US-2 对话改同一站点并在预览看到变化
  Background:
    Given 当前项目已有一次成功预览
    And 操作者具有编辑权

  Scenario: S2.1 文案类改动落在同一项目
    Given 预览中已有可识别的介绍文案
    When 操作者要求缩短该介绍
    And 任务成功结束
    Then 预览中的介绍比改前更短或更少段落
    And 站点仍是同一项目同一业务对象
    But 公网版本若已存在则保持不变直到发布更新

  Scenario: S2.2 任务未结束与预览未刷新要能区分
    Given 改动任务仍在进行
    When 操作者查看预览
    Then 能看出构建尚未完成
    And 不能把旧预览表述为「这次改动已生效」

  Scenario: S2.3 只读成员不能改
    Given 操作者仅有只读资格
    When 其要求改站点
    Then 改动被拒绝
    And 预览仍可查看
```

---

### US-3：发布稳定公网 URL

```gherkin
Feature: US-3 发布稳定公网 URL
  Background:
    Given 项目已有成功预览
    And 操作者是工作区 Owner

  Scenario: S3.1 首次发布产生可外开的稳定地址
    Given 项目从未成功发布
    When 操作者确认发布人闸
    And 发布成功
    Then 存在稳定公网 URL
    And 未登录访客能打开首页且非错误页
    And 该 URL 与项目内预览不是同一「未发布」语义

  Scenario: S3.2 非 Owner 不能发布
    Given 操作者不是 Owner
    When 其请求发布
    Then 发布被拒绝
    And 公网状态不变

  Scenario: S3.3 发布失败不冒充上线
    When 发布过程失败
    Then 项目保持未发布或保持上一成功生产版本
    And 失败原因可行动
    But 不把预览 URL 标成已上线
```

---

### US-4：更新已发布站点且预览不等于 live

```gherkin
Feature: US-4 更新已发布站点且预览不等于 live
  Background:
    Given 项目已有成功的公网版本
    And 操作者是 Owner

  Scenario: S4.1 仅预览改动不改 live
    When 操作者完成一次仅影响预览的改动
    Then 产品提示存在未上线更改
    And 未登录访客仍看到上一公网版本

  Scenario: S4.2 确认更新后 live 赶上预览意图
    Given 存在未上线更改
    When 操作者确认更新人闸且更新成功
    Then 未登录访客看到与该次更新对应的内容
    And 「未上线更改」提示清除

  Scenario: S4.3 更新失败生产保持可用旧版
    Given 存在未上线更改
    When 更新失败
    Then 未登录访客仍能打开上一可用公网版本
    And 操作者知道更新未成功
```

---

### US-6：不可逆动作必须经人闸（本期仅发布类）

```gherkin
Feature: US-6 不可逆动作必须经人闸
  Background:
    Given 存在可执行敏感动作的 Agent 任务或控件

  Scenario: S6.1 未批准则公网不变
    When 发布或更新或取消公开被提出但操作者拒绝或超时未批
    Then 公网保持原状
    And 预览可以仍是新版本

  Scenario: S6.3 同时只跑一个主构建
    Given 项目已有进行中的主构建任务
    When 操作者再发一条新的主构建指令
    Then 新构建被拒绝直到当前结束或被停止
```

写外部系统确认：**本期无连接器，S6.2 不适用。**

---

### US-8：工作区列表不串项目

```gherkin
Feature: US-8 工作区列表不串项目
  Background:
    Given 操作者属于至少一个工作区

  Scenario: S8.1 列表仅当前工作区
    When 操作者查看项目列表
    Then 只列出当前工作区的项目

  Scenario: S8.2 空列表
    Given 当前工作区没有项目
    When 操作者查看列表
    Then 看到可发送 brief 的空态
```

本期默认单工作区，S8.2 的「在别处」提示可简化。

# 本期 Feature（v3）

v1（及已上线的 v2）Feature 继续有效。本期新增 US-7、US-9、US-credits。

---

### US-7：密钥不进入对话明文

**用户故事：** As a 工作区 Owner，I want 只按名称引用凭证，So that 对话记录不会变成密钥库。

```gherkin
Feature: US-7 密钥不进入对话明文
  Background:
    Given 操作者在项目对话中

  Scenario: S7.1 粘贴私密值被拦截
    When 操作者把私密凭证值贴进对话
    Then 产品拒绝把该值作为普通消息保存给 Agent 使用
    And 引导改为在密钥库保存并按名称引用

  Scenario: S7.2 按名称引用不含值
    Given 密钥库中已有一条仅 Owner 可见值的条目
    When 操作者按名称引用该条目并描述用途
    Then Agent 获得使用该凭证的授权引用
    But 对话中不展示凭证值

  Scenario: S7.3 非 Owner 不能新增密钥
    Given 操作者不是 Owner
    When 其尝试新增密钥
    Then 操作被拒绝
```

---

### US-credits：额度可见且耗尽不撕已上线站

```gherkin
Feature: US-credits 额度可见且耗尽不撕已上线站
  Background:
    Given 操作者属于一个工作区

  Scenario: Sc.1 能看到剩余
    When 操作者查看额度
    Then 能得知当前是否还能开始新的生成或改站任务

  Scenario: Sc.2 耗尽拒绝新构建
    Given 可用额度为 0
    When 操作者提交新的主构建
    Then 请求被拒绝并说明谁能处理额度
    But 不开始会中途默默停住的任务

  Scenario: Sc.3 已发布公网在欠费宽限内仍可打开
    Given 该项目已有成功公网版本
    And 工作区额度已耗尽
    When 未登录访客打开该公网 URL
    Then 站点仍按上一成功生产版本可打开
```

---

### US-9：点选微调预览（不做设计工具）

**用户故事：** As a 编辑者，I want 点选改短文案或颜色字号，So that 小改不必整段描述元素位置。

即时无 Agent **未锁定**。下列 Then 只要求预览结果，不要求机制。

```gherkin
Feature: US-9 点选微调预览
  Background:
    Given 项目已有成功预览且构建已完成
    And 操作者具有编辑权

  Scenario: S9.1 点选改正文案后预览可区分
    When 操作者选中一段可见文案并改为更短内容且保存成功
    Then 预览中该处文案为新内容
    But 若项目已发布且未 Update，公网文案保持上一版本

  Scenario: S9.2 构建未完成不能点选改
    Given 主构建仍在进行
    When 操作者尝试点选微调
    Then 该路径不可用
    And 不能把旧预览表述为这次点选已生效

  Scenario: S9.3 只读不能点选改
    Given 操作者仅只读
    When 其尝试点选改文案
    Then 改动被拒绝

  Scenario: S9.4 结构性改动交给对话
    When 操作者对选中区域要求改布局结构
    Then 该要求进入对话主任务而不是假装侧栏已改完布局
```

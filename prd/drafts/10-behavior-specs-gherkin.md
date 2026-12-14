# 10 行为规格（Gherkin）

**status:** `draft`  
**Skill:** `cn-product-gherkin`（内置；规则来自各模块 example-mapping）  
**禁止：** 选择器、路由、点击脚本、step definitions、Cucumber runner

范围内故事 = MVP C1–C4 + 人闸 + 密钥。问题卡不进 Then。

---

### US-1：从业务 brief 生成可预览多页站点

**用户故事：** As a 独立创业者，I want 用自然语言描述业务并得到可预览的多页站点，So that 我能当场判断这是否像我的生意。

#### 行为规格（Gherkin）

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
    When 生成因额度以外的失败而中止
    Then 操作者仍能看到原 brief
    And 得到可重试或可理解的失败原因
    But 不出现空白成功态预览

  Scenario: S1.4 额度耗尽拒绝
    Given 工作区可用额度不足以开始生成
    When 操作者提交生成请求
    Then 请求被拒绝
    And 说明谁能处理额度
    But 不开始一个会中途默默停住的主任务
```

---

### US-2：对话改同一站点并在预览看到变化

**用户故事：** As a 站点创建者，I want 用对话改当前项目，So that 我不必重做一个新站就能把它改到敢发给别人。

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

**用户故事：** As a 工作区 Owner，I want 把当前预览发布为稳定公开链接，So that 未登录的访客能打开我的站点。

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
    And 该 URL 与项目内预览地址不是同一「未发布」语义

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

**用户故事：** As a Owner，I want 先改预览再显式更新公网，So that 访客不会看到我还没点头的半成品。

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

### US-5：访客提交被保存且创建者能看见

**用户故事：** As a 创建者，I want 访客的报价或联系提交被保存，So that 这个站点能产生一条真实业务数据而不是展示稿。

```gherkin
Feature: US-5 访客提交被保存且创建者能看见
  Background:
    Given 项目已启用提交落库
    And 操作者是 Owner 或可看 Inbox 的角色

  Scenario: S5.1 创建者在预览走通测试提交
    When 创建者在预览提交无害测试数据
    Then Inbox 出现对应记录
    And 该记录标明来自预览/测试环境

  Scenario: S5.2 未启用保存时不静默丢数据
    Given 项目未启用提交落库
    When 访客或创建者提交表单
    Then 提交方得到「未保存」的说明
    But Inbox 不出现伪造成功记录

  Scenario: S5.3 公网提交走生产规则
    Given 项目已发布且提交功能已上线
    And 生产凭证按发布确认就绪
    When 未登录访客提交
    Then 生产 Inbox 出现该记录
    But 不把预览测试记录默认混成生产记录

  Scenario: S5.4 保存失败不假装成功
    When 后端保存失败
    Then 提交方知道失败并可重试
    But Inbox 不出现该次成功记录

  Scenario: S5.5 防滥用 [BLOCKED: MVP 不做验证码，产品临时批准]
    Given 临时政策允许无验证码提交
    When 出现可观察滥用
    Then 本 Scenario 不作为当前通过条件
    And 交由路线图加重访
```

---

### US-6：不可逆动作必须经人闸

**用户故事：** As a Owner，I want 在发布、取消公开、写外部系统前先确认，So that Agent 不会自行改变外人可见的世界。

```gherkin
Feature: US-6 不可逆动作必须经人闸
  Background:
    Given 存在可执行敏感动作的 Agent 任务或控件

  Scenario: S6.1 未批准则公网不变
    When 发布或更新被提出但操作者拒绝或超时未批
    Then 公网保持原状
    And 预览可以仍是新版本

  Scenario: S6.2 写外部未确认则外部不变
    Given 某动作将创建或更改外部系统中的对象
    When 操作者取消确认
    Then 外部系统无该次写入

  Scenario: S6.3 同时只跑一个主构建
    Given 项目已有进行中的主构建任务
    When 操作者再发一条新的主构建指令
    Then 新构建被拒绝直到当前结束或被停止
```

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

### US-8：工作区列表不串项目（规则已明显，仍给最小 Feature）

**用户故事：** As a 多工作区用户，I want 只看见当前工作区的项目，So that 我不会以为项目丢失。

```gherkin
Feature: US-8 工作区列表不串项目
  Background:
    Given 操作者属于至少一个工作区

  Scenario: S8.1 列表仅当前工作区
    When 操作者查看项目列表
    Then 只列出当前工作区的项目

  Scenario: S8.2 空列表区分「没有」与「在别处」
    Given 当前工作区没有项目且用户在其他工作区有项目
    When 操作者查看列表
    Then 空态提示检查工作区
    But 不使用与全新用户相同的「你还从未创建」唯一文案
```

---

## 未 formulat（问题卡，留在 handoff）

| ID | 问题 | 为何不是 Scenario |
|----|------|-------------------|
| Q1 | 支付渠道与地区 | 无批准的 Then |
| Q2 | 验证码 / 滥用阈值数字 | S5.5 BLOCKED |
| Q3 | 点选微调是否必须「即时无 Agent」 | 取决于可行性；冲突则改 `05` 承诺而非猜 Then |

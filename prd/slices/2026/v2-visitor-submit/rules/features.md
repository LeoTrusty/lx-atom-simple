# 本期 Feature（v2）

v1 Feature 继续有效。本期 **新增** US-5。S5.5 不作为通过条件。

### US-5：访客提交被保存且创建者能看见

**用户故事：** As a 创建者，I want 访客的报价或联系提交被保存，So that 这个站点能产生一条真实业务数据而不是展示稿。

```gherkin
Feature: US-5 访客提交被保存且创建者能看见
  Background:
    Given 操作者是 Owner
    And 项目已能按 v1 规则预览

  Scenario: S5.1 创建者在预览走通测试提交
    Given 项目已启用提交落库
    When 创建者在预览提交无害测试数据
    Then 测试 Inbox 出现对应记录
    And 该记录标明来自预览/测试环境

  Scenario: S5.2 未启用保存时不静默丢数据
    Given 项目未启用提交落库
    When 访客或创建者提交表单
    Then 提交方得到「未保存」的说明
    But Inbox 不出现伪造成功记录

  Scenario: S5.3 公网提交走生产规则
    Given 项目已启用提交落库
    And 该能力已随 Update 出现在公网版本
    When 未登录访客提交
    Then 生产 Inbox 出现该记录
    But 不把预览测试记录默认混成生产记录

  Scenario: S5.4 保存失败不假装成功
    Given 项目已启用提交落库
    When 后端保存失败
    Then 提交方知道失败并可重试
    But Inbox 不出现该次成功记录

  Scenario: S5.6 仅预览启用未 Update 则公网仍不保存
    Given 预览已启用提交落库
    And 公网版本尚未 Update 该能力
    When 未登录访客在公网提交
    Then 提交方得到未保存或旧版行为
    But 生产 Inbox 不出现该次记录
```

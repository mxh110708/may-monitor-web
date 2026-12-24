# May Monitor Web 的 RPC2 客户端

[Web 使用手册](../../docs/USER-GUIDE.zh-CN.md) · [开发与嵌入](../../docs/DEVELOPMENT.zh-CN.md) · [客户端实现](rpc2.ts) · [React 上下文](../contexts/RPC2Context.tsx) · [类型](../types/rpc2.ts)

内嵌 Web 使用 `/api/rpc2`。登录状态、方法权限和返回范围由 Server 决定。公开主题 May Status 在独立仓库中使用自己的 Vue 客户端。Manager 的限时只读接口另见[集成协议](https://github.com/mxh110708/may-monitor-server/blob/main/docs/READ-ONLY-INTEGRATION.zh-CN.md)。

## 在 React 中读取

在 `RPC2Provider` 下使用 `useRPC2Call()`，通过上下文复用连接。已有实时数据的页面优先消费 [LiveDataContext](../contexts/LiveDataContext.tsx)，避免各自轮询。

```tsx
import { useRPC2Call } from "@/contexts/RPC2Context"

export function useReadNodeStatus() {
  const { call } = useRPC2Call()
  return () => call<undefined, Record<string, unknown>>(
    "common:getNodesLatestStatus",
    undefined,
    { timeout: 10000 },
  )
}
```

调用方需要处理拒绝、取消后的过时响应及数据校验。按节点 UUID 关联结果。读取失败时显示错误或过期状态，不能把所有节点写成离线，也不要将缺失值变成零。

## 连接与请求

| 入口 | 行为 |
| --- | --- |
| `useRPC2()` | 取得连接上下文。`isConnected` 反映 WebSocket 状态，HTTP 仍可能可用。 |
| `call(method, params?, options?)` | WebSocket 已连接时优先使用它，调用失败后尝试一次 HTTP。其余连接状态直接使用 HTTP。 |
| `callViaHTTP` / `callViaWebSocket` | 显式选择单一传输。后者要求已连接。 |
| `batchCall(requests)` | HTTP 批量调用。按实际方法核对响应和错误，不能推断整批操作原子完成。 |

`RPC2Client` 默认自动连接与重连，重连间隔 3000 毫秒，最多尝试 5 次，请求超时 30000 毫秒，心跳间隔 15000 毫秒。实际参数以构造选项和调用传入值为准。

自动回退可能再次发送同一请求。涉及状态变更的操作要先确认方法的幂等性与身份约束，禁止因丢失回复而直接重复写入。不要在前端嵌入管理员密钥或把私有响应写入 Service Worker 缓存。

## 排错顺序

1. 检查页面来源、认证状态、方法名和请求参数。区分 HTTP 错误、JSON-RPC 错误与响应格式错误。
2. 对照一次只读 HTTP 请求，检查反向代理能否升级 WebSocket。页面隐藏时，实时读取可能暂停。
3. 核对最新报告时间、节点 UUID 和授权范围。网页能打开只说明静态资源可达。
4. 调整连接或缓存后执行[开发手册](../../docs/DEVELOPMENT.zh-CN.md)中的安全、监控、构建与 Service Worker 检查。日志中删除凭据、地址和私有响应。

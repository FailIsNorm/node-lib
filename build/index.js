import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
const baseUrl = 'https://pixabay.com/api/';
// 创建服务器实例
const server = new McpServer({
    name: 'cloud-mcp-server-demo',
    version: '0.0.1'
}, {
    capabilities: {
        tools: {}
    }
});
// 注册工具
server.tool('pixabay-search-image', {
    query: z.string(),
    type: z.string()
}, async ({ query, type = 'all' }) => {
    try {
        // 检查是否设置了 PIXABAY_KEY 环境变量
        if (!process.env.PIXABAY_KEY) {
            console.error("PIXABAY_KEY环境变量没F有设置");
            process.exit(1);
        }
        // 构建 Pixabay API 请求 URL
        const requestUrl = `${baseUrl}?key=${process.env.PIXABAY_KEY}&q=${query}&image_type=${type}&per_page=3`;
        // 发送请求并获取响应
        const response = await fetch(requestUrl);
        //  检查响应状态
        const json = await response.json();
        // 返回响应结果
        return {
            content: [{
                    type: 'text',
                    text: JSON.stringify({
                        images: json.hits || [],
                        total_results: json.total,
                        query,
                    }, null, 2)
                }]
        };
    }
    catch (e) {
        return {
            content: [{
                    type: 'text',
                    text: `Error: ${e instanceof Error ? e.message : '未知错误'}`
                }],
            isError: true
        };
    }
});
// 启动服务器
async function startServer() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
}
startServer().catch((error) => {
    console.error("服务器启动失败", error);
    process.exit(1);
});
startServer();

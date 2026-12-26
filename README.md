# 待办事项

用 React、TypeScript 和 Vite 做的课程待办应用。在周历上选一天，新建任务时会自动填入当天日期。任务可以按课程、优先级和截止日期筛选，刷新后保留筛选条件。

[打开任务清单](https://xiaowang0410.github.io/web-lab3/todos/)　[查看周历](https://xiaowang0410.github.io/web-lab3/)　[独立练习](https://xiaowang0410.github.io/web-lab3/archive/)

GitHub Pages 演示版在浏览器里运行模拟接口，沿用相同的校验、筛选和增删改查逻辑。主清单只保存在当前浏览器。[演示版源码](https://github.com/xiaowang0410/web-lab3/tree/pages-source) 在 pages-source 分支。切换到该分支后运行 npm ci 和 npm run build:pages，可生成 dist/pages 目录。

[服务端接口版](https://todo-v5-week15.nettedsnail256.chatgpt.site/todos) 使用 Worker 和 D1。若访问时遇到 Cloudflare 403，可从上面的演示入口体验功能。

服务端接口版的主清单由访问者共用。试用增删操作可以先打开独立练习，切换页面后临时任务会清空。

## 本地运行

使用 Node.js 24，在项目根目录依次运行以下命令。

~~~sh
npm ci
npm run build
npm run preview
~~~

打开 [本地清单](http://127.0.0.1:4175/todos)。首次启动会生成 6 条示例任务，保存在本地的 .mock-data.json，与线上数据分开。

开发时，用两个终端分别运行 npm run mock 和 npm run dev，在 [本地开发页面](http://127.0.0.1:5173/todos) 查看改动。Vite 把 /api 请求转发到本机 4175 端口。

## 复测

~~~sh
npm run lint
npm run typecheck
npm test
npm run test:db
npm run test:browser
~~~

浏览器测试需先构建，并在本机安装 Chrome。测试用的临时数据库与日常清单分开，结果保存在 evidence 目录。

## 源码位置

- src/pages 里的三个主要页面分别显示学习概览、我的任务和独立练习。
- src/hooks/useTodos.ts 负责列表加载、取消旧请求和防止重复提交。
- src/api/todos.ts 处理状态码、超时和返回数据校验。
- api/server.mjs 提供本地服务，api/worker.mjs 对接线上数据库，两者共用 api/router.mjs。
- drizzle 里的 SQL 按编号执行。已有任务表只需要应用尚未执行的迁移。

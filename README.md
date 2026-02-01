# 动态签名验证系统

基于模式识别的手写签名身份验证应用程序，实现自动化识别与真伪鉴别功能。

## 功能特性

- 📝 **签名输入**：支持鼠标和触摸设备绘制签名
- 🧠 **模式识别**：模拟动态签名验证算法
- 📊 **实时反馈**：验证结果即时显示
- ⚙️ **参数配置**：可调节匹配阈值和验证模式
- 📋 **历史记录**：展示最近验证记录
- 🔍 **特征提取**：笔画速度、压力、顺序、时长等特征显示
- 💫 **Toast 通知**：优雅的操作提示

## 技术栈

- **React 18** - 用户界面框架
- **TypeScript** - 类型安全
- **Tailwind CSS** - 原子化 CSS 框架
- **Vite** - 构建工具
- **Canvas API** - 高性能签名绘制（含 Retina 屏适配）

## 技术亮点

### 高性能绘图架构
- 使用 `requestAnimationFrame` 实现流畅的 60fps 绘图体验
- 基于 React Ref 的状态管理，避免不必要的重渲染
- 异步绘图队列，消除绘制卡顿

### Retina/高分屏适配
- 自动检测 `devicePixelRatio`
- Canvas 尺寸按像素比缩放，保持清晰度
- 使用 ResizeObserver 监听窗口变化，实时调整

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 http://localhost:5173 查看应用

### 生产构建

```bash
npm run build
```

### 预览构建结果

```bash
npm run preview
```

## 项目结构

```
├── src/
│   ├── components/
│   │   └── SignatureCanvas.tsx  # 高性能签名画布组件
│   ├── contexts/
│   │   └── ToastContext.tsx     # Toast 通知上下文
│   ├── types/
│   │   └── index.ts             # TypeScript 类型定义
│   ├── App.tsx                  # 主应用组件
│   ├── main.tsx                 # 应用入口
│   └── index.css                # 全局样式
├── index.html                   # HTML 入口
├── package.json                 # 项目配置
├── tsconfig.json                # TypeScript 配置
├── vite.config.ts               # Vite 配置
├── tailwind.config.js           # Tailwind CSS 配置
└── postcss.config.js            # PostCSS 配置
```

## 使用说明

1. **绘制签名**：在签名输入区域使用鼠标或触摸设备绘制您的签名
2. **清除签名**：点击"清除签名"按钮可重置画布
3. **验证签名**：点击"验证签名"按钮进行签名验证
4. **调整参数**：使用滑块调整匹配阈值，选择验证模式（动态/静态/混合）

## 浏览器兼容性

- Chrome/Edge 80+
- Firefox 75+
- Safari 13+

## License

MIT

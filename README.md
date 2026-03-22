# 🎼 OpenClaw Skill Composer

**Visual workflow builder for OpenClaw** - Drag, drop, and connect skills into powerful automation pipelines.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)
![React](https://img.shields.io/badge/React-18.2-61dafb)

## 🎯 What It Does

Turn complex multi-skill workflows into visual flowcharts. No coding required—just drag skills, connect them, configure parameters, and export production-ready code.

### Key Features

- **🎨 Visual Flow Builder** - ReactFlow-powered drag-and-drop interface
- **🔌 Skill Library** - Browse and add OpenClaw skills from ClawHub
- **🔗 Smart Connections** - Auto-validate input/output compatibility
- **⚙️ Parameter Editor** - Visual forms for skill configuration
- **💾 Export Options** - Generate TypeScript, JavaScript, or YAML
- **📤 Share Workflows** - Export/import workflow definitions
- **🧪 Test Mode** - Dry-run workflows before deployment
- **📚 Template Gallery** - Pre-built workflow patterns

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open browser
open http://localhost:3000
```

## 📖 Usage

### 1. Build a Workflow

1. Drag skills from the left sidebar onto the canvas
2. Connect output ports to input ports
3. Configure each skill's parameters in the right panel
4. Add conditional logic and error handlers

### 2. Export Code

Click **Export** → Choose format:

```typescript
// Generated TypeScript example
import { exec, web_fetch, message } from 'openclaw-sdk';

export async function workflow(input: WorkflowInput) {
  const data = await web_fetch({ url: input.url });
  const summary = await exec({ command: `ai summarize "${data}"` });
  await message({ action: 'send', target: input.recipient, message: summary });
}
```

### 3. Deploy

- **Local**: Copy to `~/.openclaw/workflows/`
- **Production**: Push to GitHub and link in OpenClaw config
- **Share**: Export as `.ocw` file and share with the community

## 🎓 Example Workflows

### Daily Digest Pipeline

```
web_fetch (RSS) → filter → summarize → message (email)
```

### Smart Home Automation

```
sensor → threshold_check → conditional → [lights, notification]
```

### Content Publishing

```
github_webhook → validate → build → deploy → social_share
```

## 🏗️ Architecture

- **Frontend**: Next.js 14 + React 18 + TypeScript
- **Flow Engine**: ReactFlow (node-based editor)
- **State**: Zustand (workflow state management)
- **UI**: Radix UI + Tailwind CSS
- **Export**: Custom code generator with Prettier formatting

## 🔧 Advanced Features

### Custom Skill Nodes

Add your own skills by creating a skill definition:

```yaml
id: custom-skill
name: My Custom Skill
inputs:
  - name: data
    type: string
outputs:
  - name: result
    type: object
```

### Conditional Logic

Add branching logic with condition nodes:

```typescript
{
  type: 'condition',
  expression: 'input.value > 100',
  onTrue: 'nodeA',
  onFalse: 'nodeB'
}
```

### Error Handling

Wrap workflows in try-catch blocks automatically:

```typescript
try {
  await workflow.execute();
} catch (error) {
  await notifyAdmin(error);
}
```

## 🛠️ Development

```bash
# Type checking
npm run type-check

# Linting
npm run lint

# Build for production
npm run build
```

## 📦 Project Structure

```
openclaw-skill-composer/
├── app/
│   ├── page.tsx           # Main canvas
│   ├── layout.tsx         # App layout
│   └── api/               # API routes
├── components/
│   ├── FlowCanvas.tsx     # ReactFlow wrapper
│   ├── SkillLibrary.tsx   # Skill browser
│   ├── NodeEditor.tsx     # Parameter editor
│   └── ExportDialog.tsx   # Code export
├── lib/
│   ├── workflow.ts        # Workflow engine
│   ├── codegen.ts         # Code generator
│   └── validation.ts      # Flow validation
└── public/
    └── skills/            # Skill definitions
```

## 🤝 Contributing

Contributions welcome! Areas for improvement:

- [ ] More skill templates
- [ ] Collaborative editing (real-time)
- [ ] Version control integration
- [ ] Testing framework integration
- [ ] Performance profiling overlay

## 📄 License

MIT © Alex - Built for the OpenClaw community

## 🔗 Links

- [OpenClaw Documentation](https://openclaw.com)
- [ClawHub](https://clawhub.com) - Skill marketplace
- [Discord Community](https://discord.gg/openclaw)

---

**Built with ❤️ for OpenClaw developers**

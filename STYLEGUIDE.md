# Style Guide

This document outlines the coding standards and UI patterns for the Memory Cards project. Follow these guidelines to maintain consistency across the codebase.

## Code Formatting

### Indentation & Formatting

- **Indentation**: 2 spaces (not tabs)
- **Quotes**: Double quotes for strings
- **Semicolons**: No semicolons
- **Trailing commas**: ES5 style (in objects, arrays)
- **Print width**: 100 characters

Formatting is enforced automatically:

- **Pre-commit hook**: Prettier runs on all staged files via Husky + lint-staged
- **Manual formatting**: Run `npm run format` to format all files
- **Check formatting**: Run `npm run format:check` to verify without changing files

### File Structure

```
app/                    # Next.js App Router pages
  layout.tsx           # Root layout with Providers
  page.tsx             # Home page
  deck/[id]/page.tsx   # Dynamic study page

components/            # React components
  ui/                  # Reusable UI primitives
  Header.tsx           # App header with theme toggle
  DeckList.tsx         # Main deck management
  Flashcard.tsx        # Study card component
  ChatInterface.tsx    # AI assistant widget
  Providers.tsx        # Theme + Toast providers

lib/                   # Utilities and data layer
  db.ts               # Dexie database schema
  algo.ts             # Spaced repetition algorithm
  utils.ts            # Helper functions
```

## UI Components

### Use Radix Themes

This project uses [Radix Themes](https://www.radix-ui.com/themes) as the primary component library. **Always prefer Radix components over raw HTML elements or custom implementations.**

#### Layout Components

```tsx
// ✅ DO: Use Radix layout primitives
import { Box, Flex, Grid, Container } from "@radix-ui/themes"

<Flex direction="column" gap="4" align="center">
  <Box p="4">Content</Box>
</Flex>

<Grid columns={{ initial: "1", sm: "2" }} gap="4">
  {items.map(item => <Card key={item.id} />)}
</Grid>

// ❌ DON'T: Use raw divs for layout
<div className="flex flex-col gap-4 items-center">
  <div className="p-4">Content</div>
</div>
```

#### Typography

```tsx
// ✅ DO: Use Radix Text and Heading
import { Text, Heading } from "@radix-ui/themes"

<Heading size="6" weight="bold">Title</Heading>
<Text size="2" color="gray">Subtitle</Text>

// ❌ DON'T: Use raw HTML elements
<h1 className="text-2xl font-bold">Title</h1>
<p className="text-sm text-gray-500">Subtitle</p>
```

#### Interactive Components

```tsx
// ✅ DO: Use Radix interactive components
import { Button, IconButton, Dialog, Select, TextField } from "@radix-ui/themes"

<Button variant="solid" size="2">Click me</Button>
<IconButton variant="ghost" size="2"><Icon /></IconButton>

<Dialog.Root>
  <Dialog.Trigger>
    <Button>Open</Button>
  </Dialog.Trigger>
  <Dialog.Content>
    <Dialog.Title>Title</Dialog.Title>
    <Dialog.Description>Description</Dialog.Description>
  </Dialog.Content>
</Dialog.Root>

<TextField.Root placeholder="Enter text" size="2" />

// ❌ DON'T: Use custom button implementations or raw HTML
<button className="bg-blue-500 px-4 py-2">Click me</button>
<input className="border p-2" />
```

#### Cards

```tsx
// ✅ DO: Use Radix Card
import { Card } from "@radix-ui/themes"

<Card size="3">
  <Flex direction="column" gap="2">
    <Heading size="4">Card Title</Heading>
    <Text color="gray">Card content</Text>
  </Flex>
</Card>

// ❌ DON'T: Create custom card divs
<div className="border rounded-lg p-4 shadow">...</div>
```

### Radix Themes Props Reference

#### Common Size Scale

- `"1"` - Extra small
- `"2"` - Small (default for most components)
- `"3"` - Medium
- `"4"` - Large

#### Common Variants

- `"solid"` - Filled background (primary actions)
- `"soft"` - Subtle background (secondary actions)
- `"ghost"` - No background (tertiary actions)
- `"outline"` - Border only

#### Spacing Scale

Use Radix spacing tokens: `"1"`, `"2"`, `"3"`, `"4"`, `"5"`, `"6"`, `"7"`, `"8"`, `"9"`

```tsx
<Box p="4" m="2" />           // padding: 4, margin: 2
<Flex gap="3" />              // gap between children
<Text mt="2" mb="4" />        // margin top/bottom
```

#### Colors

Use semantic color names: `"gray"`, `"red"`, `"green"`, `"blue"`, `"violet"` (accent)

```tsx
<Text color="gray">Muted text</Text>
<Button color="red" variant="soft">Delete</Button>
<IconButton color="green">✓</IconButton>
```

### CSS Variables

When you need custom styles, use Radix CSS variables for consistency:

```tsx
// ✅ DO: Use Radix CSS variables
<Box style={{
  background: "var(--gray-a3)",
  borderRadius: "var(--radius-3)",
  border: "1px solid var(--gray-a5)"
}}>

// Color variables
// --gray-1 to --gray-12 (solid colors, light to dark)
// --gray-a1 to --gray-a12 (alpha/transparent versions)
// --accent-1 to --accent-12 (theme accent color - violet)
// --red-*, --green-*, --blue-* (semantic colors)

// Radius variables
// --radius-1 to --radius-6

// ❌ DON'T: Use hardcoded colors
<Box style={{ background: "#f5f5f5", borderRadius: "8px" }}>
```

## Dark Mode

The app supports dark mode via the `useTheme` hook from `@/components/Providers`.

```tsx
import { useTheme } from "@/components/Providers"

function MyComponent() {
  const { theme, toggleTheme } = useTheme()
  // theme is "light" or "dark"
}
```

Radix Themes handles dark mode automatically - colors adapt based on the theme. Avoid hardcoding colors that won't work in both modes.

## Toast Notifications

Use the toast system instead of `alert()` or `console.log()` for user feedback:

```tsx
import { useToast } from "@/components/ui/toast"

function MyComponent() {
  const { toast } = useToast()

  const handleSuccess = () => {
    toast({
      title: "Success!",
      description: "Your action was completed.",
      variant: "success", // "default" | "success" | "error" | "info"
    })
  }
}
```

## Icons

Use [Lucide React](https://lucide.dev/) for icons:

```tsx
import { Plus, Trash2, Play, Settings } from "lucide-react"

// Standard icon size in buttons/icon buttons
<Plus size={16} />

// Larger icons for empty states or feature highlights
<Sparkles size={32} />
```

## Component Patterns

### Client Components

Add `"use client"` directive at the top of files that use:

- React hooks (`useState`, `useEffect`, etc.)
- Browser APIs (`localStorage`, `window`, etc.)
- Event handlers (`onClick`, `onChange`, etc.)

```tsx
"use client"

import { useState } from "react"
// ...
```

### Loading States

```tsx
if (!data) {
  return (
    <Flex align="center" justify="center" py="9">
      <Text color="gray">Loading...</Text>
    </Flex>
  )
}
```

### Empty States

```tsx
<Card size="3">
  <Flex direction="column" align="center" justify="center" py="9" gap="2">
    <Text size="3" color="gray" align="center">
      No items yet.
    </Text>
    <Button variant="soft" mt="2" onClick={handleCreate}>
      <Plus size={16} />
      Create your first item
    </Button>
  </Flex>
</Card>
```

### Dialog Pattern

```tsx
const [isOpen, setIsOpen] = useState(false)

<Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
  <Dialog.Trigger>
    <Button>Open Dialog</Button>
  </Dialog.Trigger>
  <Dialog.Content maxWidth="400px">
    <Dialog.Title>Dialog Title</Dialog.Title>
    <Dialog.Description size="2" color="gray" mb="4">
      Helpful description text.
    </Dialog.Description>

    {/* Form content */}

    <Flex gap="3" mt="4" justify="end">
      <Dialog.Close>
        <Button variant="soft" color="gray">Cancel</Button>
      </Dialog.Close>
      <Button onClick={handleSubmit}>Confirm</Button>
    </Flex>
  </Dialog.Content>
</Dialog.Root>
```

## Summary

1. **Use Radix Themes** for all UI components - Box, Flex, Grid, Card, Button, Dialog, etc.
2. **Use Radix CSS variables** for custom styles - `var(--gray-a3)`, `var(--radius-3)`, etc.
3. **Use 2-space indentation** - enforced by Prettier on pre-commit
4. **Use Lucide icons** with size 16 for standard UI, 32 for feature highlights
5. **Use toast notifications** instead of `alert()`
6. **Support dark mode** - avoid hardcoded colors, use semantic tokens

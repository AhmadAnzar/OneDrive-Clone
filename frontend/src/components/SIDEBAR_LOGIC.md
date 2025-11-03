# Sidebar Backend Logic Documentation

This document contains all the backend logic, state management, and data structures for the Sidebar component without any UI implementation.

## Usage

### Option 1: Use the Hook Directly

```javascript
import { useSidebar } from '../hooks/useSidebar';

function MySidebarUI() {
  const sidebar = useSidebar({
    onCreateFolder: handleCreateFolder,
    onUpload: handleUpload,
    onFolderUpload: handleFolderUpload,
    isCollapsed: sidebarCollapsed,
    setIsCollapsed: setSidebarCollapsed
  });

  // Access all sidebar logic and data from the sidebar object
  // Build your custom UI using sidebar.collapsed, sidebar.navItems, etc.
}
```

### Option 2: Use the Headless Component with Render Props

```javascript
import SidebarHeadless from '../components/SidebarHeadless';

function MyApp() {
  return (
    <SidebarHeadless
      onCreateFolder={handleCreateFolder}
      onUpload={handleUpload}
      onFolderUpload={handleFolderUpload}
      isCollapsed={sidebarCollapsed}
      setIsCollapsed={setSidebarCollapsed}
    >
      {(sidebar) => (
        <YourCustomSidebarUI {...sidebar} />
      )}
    </SidebarHeadless>
  );
}
```

---

## Return Object Structure

The `useSidebar` hook returns an object with the following properties:

### State Properties

```javascript
{
  // Boolean - whether sidebar is collapsed
  collapsed: boolean,

  // Boolean - whether "New" menu dropdown is visible
  showNewMenu: boolean,
}
```

### Refs

```javascript
{
  // Ref for the "New" menu container (for click-outside detection)
  newMenuRef: React.RefObject
}
```

### User Data

```javascript
{
  // User object from auth store
  user: {
    _id: string,
    name: string,
    email: string,
    storageUsed: number,    // bytes
    storageLimit: number,   // bytes
    ...otherFields
  },

  // Formatted user name or fallback
  userName: string  // e.g., "John Doe" or "My Account"
}
```

### Navigation Items

```javascript
{
  navItems: [
    {
      to: string,              // Route path
      iconRegular: Component,  // Fluent UI icon component (regular)
      iconFilled: Component,   // Fluent UI icon component (filled)
      label: string,           // Display label
      end: boolean            // React Router end prop (optional)
    },
    // ... more items
  ]
}
```

**Default Navigation Items:**
1. Home (`/dashboard/home`)
2. My files (`/dashboard`)
3. Shared (`/dashboard/shared`)
4. Recycle bin (`/dashboard/trash`)

### New Menu Items

```javascript
{
  newMenuItems: [
    {
      id: string,           // Unique identifier
      label: string,        // Display label
      icon: Component,      // Fluent UI icon component
      onClick: function     // Click handler (already includes close logic)
    },
    {
      id: 'divider',       // Special divider item
      type: 'divider'
    },
    // ... more items
  ]
}
```

**Default New Menu Items:**
1. New folder
2. (divider)
3. Upload files
4. Upload folder

### Storage Data

```javascript
{
  storage: {
    used: number,              // Bytes used
    limit: number,             // Bytes limit
    percentage: number,        // 0-100+ (can exceed 100)
    usedFormatted: string,     // e.g., "2.5 GB"
    limitFormatted: string,    // e.g., "15 GB"
    color: string,            // Hex color based on usage
  }
}
```

**Storage Color Logic:**
- `#0078d4` (Blue) - 0-75% usage
- `#f7b500` (Yellow) - 75-90% usage
- `#d13438` (Red) - 90%+ usage

### Action Functions

```javascript
{
  // Toggle collapse state
  toggleCollapse: () => void,

  // Toggle "New" menu dropdown
  toggleNewMenu: () => void,

  // Close "New" menu dropdown
  closeNewMenu: () => void,

  // Open "New" menu dropdown
  openNewMenu: () => void,

  // Manually set collapse state
  setCollapsed: (boolean) => void,
}
```

### Icons

Convenience exports of commonly used icons:

```javascript
{
  icons: {
    collapse: PanelLeftContractFilled,
    expand: PanelLeftExpandFilled,
    add: Add24Regular,
  }
}
```

### Dimensions

Standard OneDrive-style dimensions:

```javascript
{
  dimensions: {
    expandedWidth: 345,          // pixels
    collapsedWidth: 64,          // pixels
    transitionDuration: '0.2s',
    transitionTiming: 'cubic-bezier(0.4, 0.0, 0.2, 1)',
  }
}
```

### Colors

Microsoft Fluent UI color palette:

```javascript
{
  colors: {
    primary: '#0078d4',           // Primary blue
    primaryHover: '#0d4a8a',      // Primary blue hover
    background: '#f5f5f5',        // Sidebar background
    activeBackground: '#e1dfdd',   // Active item background
    hoverBackground: '#f3f2f1',    // Hover background
    primaryText: '#323130',        // Primary text
    secondaryText: '#605e5c',      // Secondary text
    border: '#e5e5e5',            // Border color
    divider: '#edebe9',           // Divider line
  }
}
```

---

## State Management Details

### Controlled vs Uncontrolled

The sidebar supports both controlled and uncontrolled collapse state:

**Controlled (Recommended):**
```javascript
const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

useSidebar({
  isCollapsed: sidebarCollapsed,
  setIsCollapsed: setSidebarCollapsed,
  // ... other props
});
```

**Uncontrolled:**
```javascript
useSidebar({
  // No isCollapsed/setIsCollapsed props
  // Internal state is used
});
```

### Click-Outside Detection

The hook automatically sets up click-outside detection for the "New" menu dropdown:

- When `showNewMenu` is true and user clicks outside `newMenuRef`, the menu closes
- Cleanup happens automatically on unmount
- You must attach `newMenuRef` to your dropdown container element

---

## Event Flow

### Creating a Folder

1. User clicks "New" button → `toggleNewMenu()` called → `showNewMenu = true`
2. User clicks "New folder" → `newMenuItems[0].onClick()` called
3. Inside onClick:
   - `onCreateFolder?.()` prop is called (external handler)
   - `setShowNewMenu(false)` closes the dropdown
4. Parent component handles the actual folder creation logic

### Uploading Files

Same flow as folder creation, but calls `onUpload?.()` or `onFolderUpload?.()`.

### Toggling Collapse

1. User clicks collapse/expand button → `toggleCollapse()` called
2. If controlled: `setIsCollapsed(!collapsed)` prop is called
3. If uncontrolled: internal `setLocalCollapsed(!collapsed)` is called
4. UI should animate width change from `expandedWidth` to `collapsedWidth`

---

## Dependencies

### Required npm Packages

```json
{
  "@fluentui/react-icons": "^2.x.x",
  "zustand": "^4.x.x"
}
```

### Required Store

The hook depends on `useAuthStore` from `/store/authStore.js`:

```javascript
import useAuthStore from '../store/authStore';

// Must provide:
const { user } = useAuthStore();
```

**User object must have:**
- `name` (string)
- `storageUsed` (number, bytes)
- `storageLimit` (number, bytes)

### Required Utility

The hook uses `formatBytes` from `/utils/helpers.js`:

```javascript
import { formatBytes } from '../utils/helpers';
```

---

## Complete Props Interface

```typescript
interface SidebarProps {
  // Callback when "New folder" is clicked
  onCreateFolder?: () => void;

  // Callback when "Upload files" is clicked
  onUpload?: () => void;

  // Callback when "Upload folder" is clicked
  onFolderUpload?: () => void;

  // Controlled collapse state (optional)
  isCollapsed?: boolean;

  // Controlled collapse state setter (optional)
  setIsCollapsed?: (collapsed: boolean) => void;
}
```

---

## Example: Building Your Own UI

```javascript
import { useSidebar } from '../hooks/useSidebar';

function MyCustomSidebar(props) {
  const sidebar = useSidebar(props);

  return (
    <div style={{ width: sidebar.collapsed ? sidebar.dimensions.collapsedWidth : sidebar.dimensions.expandedWidth }}>
      {/* New Button */}
      <button onClick={sidebar.toggleNewMenu}>
        <sidebar.icons.add />
        {!sidebar.collapsed && <span>New</span>}
      </button>

      {/* New Menu Dropdown */}
      {sidebar.showNewMenu && (
        <div ref={sidebar.newMenuRef}>
          {sidebar.newMenuItems.map(item =>
            item.type === 'divider' ? (
              <hr key={item.id} />
            ) : (
              <button key={item.id} onClick={item.onClick}>
                <item.icon />
                <span>{item.label}</span>
              </button>
            )
          )}
        </div>
      )}

      {/* Account Name & Collapse Button */}
      {!sidebar.collapsed && <span>{sidebar.userName}</span>}
      <button onClick={sidebar.toggleCollapse}>
        {sidebar.collapsed ? (
          <sidebar.icons.expand />
        ) : (
          <sidebar.icons.collapse />
        )}
      </button>

      {/* Navigation */}
      <nav>
        {sidebar.navItems.map(item => (
          <NavLink key={item.to} to={item.to} end={item.end}>
            {/* Your nav item UI */}
          </NavLink>
        ))}
      </nav>

      {/* Storage */}
      {sidebar.user && (
        <div>
          <div style={{
            width: `${sidebar.storage.percentage}%`,
            backgroundColor: sidebar.storage.color
          }} />
          <span>
            {sidebar.storage.usedFormatted} of {sidebar.storage.limitFormatted} used
          </span>
        </div>
      )}
    </div>
  );
}
```

---

## Testing the Logic

```javascript
import { renderHook, act } from '@testing-library/react';
import { useSidebar } from '../hooks/useSidebar';

test('toggles collapse state', () => {
  const { result } = renderHook(() => useSidebar({}));

  expect(result.current.collapsed).toBe(false);

  act(() => {
    result.current.toggleCollapse();
  });

  expect(result.current.collapsed).toBe(true);
});

test('calls onCreateFolder when new folder is clicked', () => {
  const onCreateFolder = jest.fn();
  const { result } = renderHook(() => useSidebar({ onCreateFolder }));

  act(() => {
    result.current.newMenuItems[0].onClick();
  });

  expect(onCreateFolder).toHaveBeenCalled();
  expect(result.current.showNewMenu).toBe(false);
});
```

---

## Files Created

1. `/frontend/src/hooks/useSidebar.js` - Main headless hook with all logic
2. `/frontend/src/components/SidebarHeadless.jsx` - Headless component wrapper
3. `/frontend/src/components/SIDEBAR_LOGIC.md` - This documentation

---

## Migration from Original Sidebar

The original Sidebar component at `/frontend/src/components/Sidebar.jsx` can be refactored to:

```javascript
import { useSidebar } from '../hooks/useSidebar';

function Sidebar(props) {
  const sidebar = useSidebar(props);

  return (
    {/* All your existing JSX, but using sidebar.* instead of local state */}
  );
}
```

This separates concerns: logic in the hook, presentation in the component.

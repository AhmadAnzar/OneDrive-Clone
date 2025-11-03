# Sidebar Backend Logic - Summary

All UI has been removed from the Sidebar. The backend logic is now available as reusable hooks and headless components.

## Files Created

### 1. `/frontend/src/hooks/useSidebar.js` ⭐
**Main headless hook** - Contains ALL sidebar logic without any UI.

**What it provides:**
- State management (collapsed, showNewMenu)
- Navigation items configuration
- New menu items configuration
- Storage calculations
- Event handlers (toggleCollapse, toggleNewMenu, etc.)
- Click-outside detection
- User data from store
- Colors, dimensions, icons

**Usage:**
```javascript
import { useSidebar } from '../hooks/useSidebar';

const sidebar = useSidebar({
  onCreateFolder: () => {},
  onUpload: () => {},
  onFolderUpload: () => {},
  isCollapsed: false,
  setIsCollapsed: setCollapsed
});

// Access: sidebar.collapsed, sidebar.navItems, sidebar.storage, etc.
```

---

### 2. `/frontend/src/components/SidebarHeadless.jsx`
**Headless component wrapper** - Render prop pattern for the hook.

**Usage:**
```javascript
<SidebarHeadless {...props}>
  {(sidebar) => <YourCustomUI {...sidebar} />}
</SidebarHeadless>
```

---

### 3. `/frontend/src/components/SIDEBAR_LOGIC.md`
**Complete documentation** - Every detail about the backend logic, data structures, and usage examples.

---

## Quick Access: Main Logic Properties

```javascript
const sidebar = useSidebar(props);

// === STATE ===
sidebar.collapsed          // boolean
sidebar.showNewMenu        // boolean
sidebar.newMenuRef        // React ref

// === USER DATA ===
sidebar.user              // full user object
sidebar.userName          // formatted name

// === NAVIGATION ===
sidebar.navItems          // array of nav items
sidebar.newMenuItems      // array of menu items

// === STORAGE ===
sidebar.storage.used              // bytes
sidebar.storage.limit             // bytes
sidebar.storage.percentage        // 0-100+
sidebar.storage.usedFormatted     // "2.5 GB"
sidebar.storage.limitFormatted    // "15 GB"
sidebar.storage.color             // hex color

// === ACTIONS ===
sidebar.toggleCollapse()
sidebar.toggleNewMenu()
sidebar.closeNewMenu()
sidebar.openNewMenu()
sidebar.setCollapsed(bool)

// === DESIGN TOKENS ===
sidebar.dimensions        // expandedWidth, collapsedWidth, etc.
sidebar.colors           // primary, background, etc.
sidebar.icons            // collapse, expand, add
```

---

## Navigation Items Structure

```javascript
sidebar.navItems = [
  {
    to: '/dashboard/home',
    iconRegular: Home24Regular,
    iconFilled: Home24Filled,
    label: 'Home',
    end: true
  },
  // ... 3 more items
]
```

---

## New Menu Items Structure

```javascript
sidebar.newMenuItems = [
  {
    id: 'new-folder',
    label: 'New folder',
    icon: FolderAdd24Regular,
    onClick: () => { /* calls onCreateFolder */ }
  },
  { id: 'divider', type: 'divider' },
  // ... 2 more items
]
```

---

## Storage Colors

```javascript
sidebar.storage.color returns:
- '#0078d4' (blue)   → 0-75% usage
- '#f7b500' (yellow) → 75-90% usage
- '#d13438' (red)    → 90%+ usage
```

---

## Example: Build New UI

```javascript
import { useSidebar } from '../hooks/useSidebar';

function NewSidebarUI({ onCreateFolder, onUpload, onFolderUpload }) {
  const sb = useSidebar({ onCreateFolder, onUpload, onFolderUpload });

  return (
    <aside style={{ width: sb.collapsed ? 64 : 345 }}>
      {/* New Button */}
      <button onClick={sb.toggleNewMenu}>New</button>

      {/* Dropdown */}
      {sb.showNewMenu && (
        <div ref={sb.newMenuRef}>
          {sb.newMenuItems.map(item => (
            item.type === 'divider'
              ? <hr key={item.id} />
              : <button key={item.id} onClick={item.onClick}>{item.label}</button>
          ))}
        </div>
      )}

      {/* Nav */}
      {sb.navItems.map(item => (
        <NavLink key={item.to} to={item.to}>{item.label}</NavLink>
      ))}

      {/* Storage */}
      <div>
        <div style={{
          width: `${sb.storage.percentage}%`,
          background: sb.storage.color
        }} />
        <p>{sb.storage.usedFormatted} / {sb.storage.limitFormatted}</p>
      </div>
    </aside>
  );
}
```

---

## Original Sidebar Component

The original `/frontend/src/components/Sidebar.jsx` is **still intact** with full UI.

You can:
1. Keep using it as-is
2. Refactor it to use `useSidebar()` hook
3. Build a completely new UI with the hook

---

## Dependencies

**Required packages:**
- `@fluentui/react-icons` - Icons
- `zustand` - State management (for authStore)
- `react-router-dom` - Navigation (if using NavLink in your UI)

**Required files:**
- `/store/authStore.js` - Must export user with name, storageUsed, storageLimit
- `/utils/helpers.js` - Must export formatBytes function

---

## Key Features

✅ **Separation of Concerns** - Logic completely separate from UI
✅ **Reusable** - Use the hook anywhere
✅ **Controlled/Uncontrolled** - Supports both patterns
✅ **Type-safe ready** - Easy to add TypeScript types
✅ **Testable** - Test logic without rendering UI
✅ **Flexible** - Build any UI on top
✅ **No breaking changes** - Original component still works

---

## Next Steps

1. **Import the hook:**
   ```javascript
   import { useSidebar } from './hooks/useSidebar';
   ```

2. **Build your UI** using the returned object

3. **Reference the docs** at `/frontend/src/components/SIDEBAR_LOGIC.md` for complete API

---

That's it! All backend logic is now extracted and ready to use. 🚀

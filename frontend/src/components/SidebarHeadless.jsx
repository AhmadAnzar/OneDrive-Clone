import { useSidebar } from '../hooks/useSidebar';

/**
 * Headless Sidebar Component
 * Manages all sidebar logic without rendering any UI
 * Use the render prop pattern or access via ref
 */
function SidebarHeadless({ children, onCreateFolder, onUpload, onFolderUpload, isCollapsed, setIsCollapsed }) {
  const sidebarLogic = useSidebar({
    onCreateFolder,
    onUpload,
    onFolderUpload,
    isCollapsed,
    setIsCollapsed
  });

  // Render prop pattern - pass all logic to children
  if (typeof children === 'function') {
    return children(sidebarLogic);
  }

  // If no children, render nothing (pure logic component)
  return null;
}

export default SidebarHeadless;

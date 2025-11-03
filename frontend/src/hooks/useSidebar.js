import { useState, useRef, useEffect } from 'react';
import {
  Home24Regular,
  Home24Filled,
  Folder24Regular,
  Folder24Filled,
  People24Regular,
  People24Filled,
  Delete24Regular,
  Delete24Filled,
  Add24Regular,
  ArrowUpload24Regular,
  FolderAdd24Regular,
  FolderArrowUp24Regular,
  PanelLeftContractFilled,
  PanelLeftExpandFilled
} from '@fluentui/react-icons';
import useAuthStore from '../store/authStore';
import { formatBytes } from '../utils/helpers';

/**
 * Headless Sidebar Hook
 * Provides all sidebar logic without UI
 */
export const useSidebar = ({
  onCreateFolder,
  onUpload,
  onFolderUpload,
  isCollapsed: controlledCollapsed,
  setIsCollapsed: controlledSetIsCollapsed
}) => {
  // State Management
  const [localCollapsed, setLocalCollapsed] = useState(false);
  const [showNewMenu, setShowNewMenu] = useState(false);
  const newMenuRef = useRef(null);

  // User Data from Store
  const { user } = useAuthStore();

  // Determine if using controlled or uncontrolled state
  const isControlled = controlledCollapsed !== undefined;
  const collapsed = isControlled ? controlledCollapsed : localCollapsed;
  const setCollapsed = isControlled ? controlledSetIsCollapsed : setLocalCollapsed;

  // Navigation Items Configuration
  const navItems = [
    {
      to: '/dashboard/home',
      iconRegular: Home24Regular,
      iconFilled: Home24Filled,
      label: 'Home',
      end: true
    },
    {
      to: '/dashboard',
      iconRegular: Folder24Regular,
      iconFilled: Folder24Filled,
      label: 'My files',
      end: true
    },
    {
      to: '/dashboard/shared',
      iconRegular: People24Regular,
      iconFilled: People24Filled,
      label: 'Shared'
    },
    {
      to: '/dashboard/trash',
      iconRegular: Delete24Regular,
      iconFilled: Delete24Filled,
      label: 'Recycle bin'
    },
  ];

  // New Menu Items Configuration
  const newMenuItems = [
    {
      id: 'new-folder',
      label: 'New folder',
      icon: FolderAdd24Regular,
      onClick: () => {
        onCreateFolder?.();
        setShowNewMenu(false);
      }
    },
    { id: 'divider', type: 'divider' },
    {
      id: 'upload-files',
      label: 'Upload files',
      icon: ArrowUpload24Regular,
      onClick: () => {
        onUpload?.();
        setShowNewMenu(false);
      }
    },
    {
      id: 'upload-folder',
      label: 'Upload folder',
      icon: FolderArrowUp24Regular,
      onClick: () => {
        onFolderUpload?.();
        setShowNewMenu(false);
      }
    }
  ];

  // Storage Calculations
  const storageUsed = user?.storageUsed || 0;
  const storageLimit = user?.storageLimit || 0;
  const storagePercentage = user ? (storageUsed / storageLimit) * 100 : 0;
  const storageUsedFormatted = formatBytes(storageUsed);
  const storageLimitFormatted = formatBytes(storageLimit);

  // Storage Color based on percentage
  const getStorageColor = () => {
    if (storagePercentage > 90) return '#d13438'; // Critical - Red
    if (storagePercentage > 75) return '#f7b500'; // Warning - Yellow
    return '#0078d4'; // Normal - Blue
  };

  // Event Handlers
  const toggleCollapse = () => {
    setCollapsed(!collapsed);
  };

  const toggleNewMenu = () => {
    setShowNewMenu(!showNewMenu);
  };

  const closeNewMenu = () => {
    setShowNewMenu(false);
  };

  const openNewMenu = () => {
    setShowNewMenu(true);
  };

  // Click Outside Detection
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (newMenuRef.current && !newMenuRef.current.contains(event.target)) {
        setShowNewMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Return all the logic and data
  return {
    // State
    collapsed,
    showNewMenu,

    // Refs
    newMenuRef,

    // User Data
    user,
    userName: user?.name || 'My Account',

    // Navigation
    navItems,

    // New Menu
    newMenuItems,

    // Storage Data
    storage: {
      used: storageUsed,
      limit: storageLimit,
      percentage: storagePercentage,
      usedFormatted: storageUsedFormatted,
      limitFormatted: storageLimitFormatted,
      color: getStorageColor(),
    },

    // Actions
    toggleCollapse,
    toggleNewMenu,
    closeNewMenu,
    openNewMenu,
    setCollapsed,

    // Icons (for convenience)
    icons: {
      collapse: PanelLeftContractFilled,
      expand: PanelLeftExpandFilled,
      add: Add24Regular,
    },

    // Dimensions
    dimensions: {
      expandedWidth: 345,
      collapsedWidth: 64,
      transitionDuration: '0.2s',
      transitionTiming: 'cubic-bezier(0.4, 0.0, 0.2, 1)',
    },

    // Colors (for consistency)
    colors: {
      primary: '#0078d4',
      primaryHover: '#0d4a8a',
      background: '#f5f5f5',
      activeBackground: '#e1dfdd',
      hoverBackground: '#f3f2f1',
      primaryText: '#323130',
      secondaryText: '#605e5c',
      border: '#e5e5e5',
      divider: '#edebe9',
    }
  };
};

export default useSidebar;

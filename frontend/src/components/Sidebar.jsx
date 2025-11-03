import { NavLink } from 'react-router-dom';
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
  ArrowUpload20Regular,
  FolderArrowUp20Regular,
  PanelLeftContractFilled,
  PanelLeftExpandFilled,
  DocumentText20Regular
} from '@fluentui/react-icons';
import { useState, useRef, useEffect } from 'react';
import useAuthStore from '../store/authStore';
import useThemeStore from '../store/themeStore';
import { formatBytes } from '../utils/helpers';

function Sidebar({
  onCreateFolder,
  onUpload,
  onFolderUpload,
  onCreateWord,
  onCreateExcel,
  onCreatePowerPoint,
  onCreateOneNote,
  onCreateExcelSurvey,
  onCreateTextDocument,
  isCollapsed,
  setIsCollapsed
}) {
  const { user } = useAuthStore();
  const { theme } = useThemeStore();
  const [localCollapsed, setLocalCollapsed] = useState(false);
  const [showNewMenu, setShowNewMenu] = useState(false);
  const newMenuRef = useRef(null);

  const collapsed = isCollapsed !== undefined ? isCollapsed : localCollapsed;
  const toggleCollapsed = isCollapsed !== undefined ? setIsCollapsed : setLocalCollapsed;

  // Theme colors
  const colors = {
    background: theme === 'dark' ? '#1a1a1a' : '#f5f5f5',
    primary: '#0078d4',
    primaryHover: '#0d4a8a',
    menuBg: theme === 'dark' ? '#3d3d3d' : 'white',
    menuBorder: theme === 'dark' ? '#505050' : '#e5e5e5',
    menuHover: theme === 'dark' ? '#404040' : '#f3f2f1',
    activeBg: theme === 'dark' ? '#404040' : '#e1dfdd',
    hoverBg: theme === 'dark' ? '#3d3d3d' : '#f3f2f1',
    text: theme === 'dark' ? '#ffffff' : '#323130',
    textSecondary: theme === 'dark' ? '#b0b0b0' : '#605e5c',
    activeIndicator: theme === 'dark' ? '#0078d4' : '#004ca5',
    activeIcon: theme === 'dark' ? '#0078d4' : '#004ca5',
    divider: theme === 'dark' ? '#505050' : '#edebe9',
    iconColor: theme === 'dark' ? '#b0b0b0' : '#605e5c',
  };

  const navItems = [
    { to: '/dashboard/home', iconRegular: Home24Regular, iconFilled: Home24Filled, label: 'Home', end: true },
    { to: '/dashboard', iconRegular: Folder24Regular, iconFilled: Folder24Filled, label: 'My files', end: true },
    { to: '/dashboard/shared', iconRegular: People24Regular, iconFilled: People24Filled, label: 'Shared' },
    { to: '/dashboard/trash', iconRegular: Delete24Regular, iconFilled: Delete24Filled, label: 'Recycle bin' },
  ];

  const storagePercentage = user ? (user.storageUsed / user.storageLimit) * 100 : 0;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (newMenuRef.current && !newMenuRef.current.contains(event.target)) {
        setShowNewMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div
      style={{
        width: collapsed ? '68px' : '266px',
        backgroundColor: colors.background,
        transition: 'width 0.2s cubic-bezier(0.4, 0.0, 0.2, 1)',
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden'
      }}
    >
      {/* New Button */}
      <div style={{ padding: collapsed ? '8px 12px' : '16px 16px 8px 16px', flexShrink: 0 }}>
        {!collapsed ? (
          <div ref={newMenuRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setShowNewMenu(!showNewMenu)}
              style={{
                width: '172px',
                height: '44px',
                backgroundColor: showNewMenu ? colors.primaryHover : colors.primary,
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                fontWeight: 500,
                fontSize: '14px',
                transition: 'background-color 0.1s'
              }}
              onMouseEnter={(e) => !showNewMenu && (e.currentTarget.style.backgroundColor = colors.primaryHover)}
              onMouseLeave={(e) => !showNewMenu && (e.currentTarget.style.backgroundColor = colors.primary)}
            >
              <Add24Regular style={{ fontSize: '24px', width: '24px', height: '24px' }} />
              <span>New</span>
            </button>
            {showNewMenu && (
              <div style={{
                position: 'absolute',
                left: 0,
                right: 0,
                marginTop: '8px',
                backgroundColor: colors.menuBg,
                border: `1px solid ${colors.menuBorder}`,
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                zIndex: 50,
                padding: '8px 0',
                overflow: 'hidden',
                maxHeight: '400px',
                overflowY: 'auto'
              }}>
                <button onClick={() => { onCreateFolder?.(); setShowNewMenu(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', color: colors.text, transition: 'background-color 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.menuHover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <img src="/folder.png" alt="Folder" style={{ width: '15px', height: '15px', marginRight: '10px' }} />
                  <span>Folder</span>
                </button>

                <div style={{ height: '1px', backgroundColor: colors.divider, margin: '4px 0' }}></div>

                <button onClick={() => { onUpload?.(); setShowNewMenu(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', color: colors.text, transition: 'background-color 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.menuHover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <ArrowUpload20Regular style={{ marginRight: '10px', color: colors.iconColor, fontSize: '20px', width: '20px', height: '20px' }} />
                  <span>Files upload</span>
                </button>
                <button onClick={() => { onFolderUpload?.(); setShowNewMenu(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', color: colors.text, transition: 'background-color 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.menuHover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <FolderArrowUp20Regular style={{ marginRight: '10px', color: colors.iconColor, fontSize: '20px', width: '20px', height: '20px' }} />
                  <span>Folder upload</span>
                </button>

                <div style={{ height: '1px', backgroundColor: colors.divider, margin: '4px 0' }}></div>

                <button onClick={() => { window.open('https://www.office.com/launch/word', '_blank'); setShowNewMenu(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', color: colors.text, transition: 'background-color 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.menuHover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <img src="/world.png" alt="Word" style={{ width: '15px', height: '15px', marginRight: '10px' }} />
                  <span>Word document</span>
                </button>
                <button onClick={() => { window.open('https://www.office.com/launch/excel', '_blank'); setShowNewMenu(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', color: colors.text, transition: 'background-color 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.menuHover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <img src="/xcel.png" alt="Excel" style={{ width: '15px', height: '15px', marginRight: '10px' }} />
                  <span>Excel workbook</span>
                </button>
                <button onClick={() => { window.open('https://www.office.com/launch/powerpoint', '_blank'); setShowNewMenu(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', color: colors.text, transition: 'background-color 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.menuHover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <img src="/power.png" alt="PowerPoint" style={{ width: '15px', height: '15px', marginRight: '10px' }} />
                  <span>PowerPoint presentation</span>
                </button>
                <button onClick={() => { window.open('https://www.office.com/launch/onenote', '_blank'); setShowNewMenu(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', color: colors.text, transition: 'background-color 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.menuHover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <img src="/onenotebook.svg" alt="OneNote" style={{ width: '15px', height: '15px', marginRight: '10px' }} />
                  <span>OneNote notebook</span>
                </button>
                <button onClick={() => { window.open('https://www.office.com/launch/forms', '_blank'); setShowNewMenu(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', color: colors.text, transition: 'background-color 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.menuHover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <img src="/xcel.png" alt="Excel Survey" style={{ width: '15px', height: '15px', marginRight: '10px' }} />
                  <span>Excel survey</span>
                </button>

                <div style={{ height: '1px', backgroundColor: colors.divider, margin: '4px 0' }}></div>

                <button onClick={() => { onCreateTextDocument?.(); setShowNewMenu(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', color: colors.text, transition: 'background-color 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.menuHover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <DocumentText20Regular style={{ marginRight: '10px', color: colors.iconColor, fontSize: '20px', width: '20px', height: '20px' }} />
                  <span>Text Document</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div ref={newMenuRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setShowNewMenu(!showNewMenu)}
              title="New"
              style={{
                width: '100%',
                height: '40px',
                backgroundColor: colors.primary,
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'background-color 0.1s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.primaryHover}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.primary}
            >
              <Add24Regular style={{ fontSize: '24px', width: '24px', height: '24px' }} />
            </button>
            {showNewMenu && (
              <div style={{
                position: 'absolute',
                left: 'calc(100% + 8px)',
                top: 0,
                width: '220px',
                backgroundColor: colors.menuBg,
                border: `1px solid ${colors.menuBorder}`,
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                zIndex: 50,
                padding: '8px 0',
                maxHeight: '400px',
                overflowY: 'auto'
              }}>
                <button onClick={() => { onCreateFolder?.(); setShowNewMenu(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', color: colors.text, transition: 'background-color 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.menuHover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <img src="/folder.png" alt="Folder" style={{ width: '15px', height: '15px', marginRight: '10px' }} />
                  <span>Folder</span>
                </button>

                <div style={{ height: '1px', backgroundColor: colors.divider, margin: '4px 0' }}></div>

                <button onClick={() => { onUpload?.(); setShowNewMenu(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', color: colors.text, transition: 'background-color 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.menuHover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <ArrowUpload20Regular style={{ marginRight: '10px', color: colors.iconColor, fontSize: '20px', width: '20px', height: '20px' }} />
                  <span>Files upload</span>
                </button>
                <button onClick={() => { onFolderUpload?.(); setShowNewMenu(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', color: colors.text, transition: 'background-color 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.menuHover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <FolderArrowUp20Regular style={{ marginRight: '10px', color: colors.iconColor, fontSize: '20px', width: '20px', height: '20px' }} />
                  <span>Folder upload</span>
                </button>

                <div style={{ height: '1px', backgroundColor: colors.divider, margin: '4px 0' }}></div>

                <button onClick={() => { window.open('https://www.office.com/launch/word', '_blank'); setShowNewMenu(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', color: colors.text, transition: 'background-color 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.menuHover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <img src="/world.png" alt="Word" style={{ width: '15px', height: '15px', marginRight: '10px' }} />
                  <span>Word document</span>
                </button>
                <button onClick={() => { window.open('https://www.office.com/launch/excel', '_blank'); setShowNewMenu(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', color: colors.text, transition: 'background-color 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.menuHover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <img src="/xcel.png" alt="Excel" style={{ width: '15px', height: '15px', marginRight: '10px' }} />
                  <span>Excel workbook</span>
                </button>
                <button onClick={() => { window.open('https://www.office.com/launch/powerpoint', '_blank'); setShowNewMenu(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', color: colors.text, transition: 'background-color 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.menuHover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <img src="/power.png" alt="PowerPoint" style={{ width: '15px', height: '15px', marginRight: '10px' }} />
                  <span>PowerPoint presentation</span>
                </button>
                <button onClick={() => { window.open('https://www.office.com/launch/onenote', '_blank'); setShowNewMenu(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', color: colors.text, transition: 'background-color 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.menuHover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <img src="/onenotebook.svg" alt="OneNote" style={{ width: '15px', height: '15px', marginRight: '10px' }} />
                  <span>OneNote notebook</span>
                </button>
                <button onClick={() => { window.open('https://www.office.com/launch/forms', '_blank'); setShowNewMenu(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', color: colors.text, transition: 'background-color 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.menuHover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <img src="/xcel.png" alt="Excel Survey" style={{ width: '15px', height: '15px', marginRight: '10px' }} />
                  <span>Excel survey</span>
                </button>

                <div style={{ height: '1px', backgroundColor: colors.divider, margin: '4px 0' }}></div>

                <button onClick={() => { onCreateTextDocument?.(); setShowNewMenu(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', color: colors.text, transition: 'background-color 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.menuHover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <DocumentText20Regular style={{ marginRight: '10px', color: colors.iconColor, fontSize: '20px', width: '20px', height: '20px' }} />
                  <span>Text Document</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: collapsed ? '8px 12px' : '8px', overflowY: 'auto', overflowX: 'hidden', minHeight: 0 }}>
        {/* Account Name and Collapse Button */}
        {!collapsed ? (
          <div style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 10px 8px 20px',
            marginBottom: '6px',
            borderRadius: '4px',
            backgroundColor: 'transparent',
            cursor: 'pointer',
            transition: 'background-color 0.1s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hoverBg}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <span style={{ fontSize: '14px', fontWeight: 400, color: colors.textSecondary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
              {user?.name || 'My Account'}
            </span>
            <button
              onClick={() => toggleCollapsed(!collapsed)}
              title="Collapse sidebar"
              style={{
                padding: '0',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginLeft: '8px'
              }}
            >
              <PanelLeftContractFilled style={{ color: colors.iconColor, fontSize: '20px', width: '20px', height: '20px' }} />
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '6px' }}>
            <button
              onClick={() => toggleCollapsed(!collapsed)}
              title="Expand sidebar"
              style={{
                padding: '8px 6px',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background-color 0.1s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.activeBg}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <PanelLeftExpandFilled style={{ color: colors.iconColor, fontSize: '20px', width: '20px', height: '20px' }} />
            </button>
          </div>
        )}

        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            title={collapsed ? item.label : ''}
            style={{ textDecoration: 'none' }}
          >
            {({ isActive }) => {
              const Icon = isActive ? item.iconFilled : item.iconRegular;
              return (
                <div
                  style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    padding: collapsed ? '8px 6px' : '8px 10px 8px 20px',
                    marginBottom: '6px',
                    borderRadius: '4px',
                    backgroundColor: isActive ? colors.activeBg : 'transparent',
                    cursor: 'pointer',
                    transition: 'background-color 0.1s'
                  }}
                  onMouseEnter={(e) => !isActive && (e.currentTarget.style.backgroundColor = colors.hoverBg)}
                  onMouseLeave={(e) => !isActive && (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  {isActive && (
                    <div style={{
                      position: 'absolute',
                      left: '0px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: '3px',
                      height: '16px',
                      backgroundColor: colors.activeIndicator,
                      borderRadius: '0 2px 2px 0'
                    }}></div>
                  )}
                  <Icon style={{ fontSize: '19px', width: '19px', height: '19px', color: isActive ? colors.activeIcon : colors.iconColor, flexShrink: 0 }} />
                  {!collapsed && (
                    <span style={{
                      marginLeft: '10px',
                      fontSize: '14px',
                      fontWeight: isActive ? 600 : 400,
                      color: isActive ? colors.text : colors.textSecondary,
                      whiteSpace: 'nowrap'
                    }}>
                      {item.label}
                    </span>
                  )}
                </div>
              );
            }}
          </NavLink>
        ))}
      </nav>

      {/* Storage - Always at bottom */}
      {user && !collapsed && (
        <div style={{ padding: '16px', flexShrink: 0 }}>
          <div style={{ fontSize: '11px', fontWeight: 600, color: colors.textSecondary, marginBottom: '8px' }}>
            Storage
          </div>
          <div style={{ width: '100%', height: '4px', backgroundColor: colors.activeBg, borderRadius: '2px', overflow: 'hidden', marginBottom: '8px' }}>
            <div style={{
              width: `${Math.min(storagePercentage, 100)}%`,
              height: '100%',
              backgroundColor: storagePercentage > 90 ? '#d13438' : storagePercentage > 75 ? '#f7b500' : '#0078d4',
              transition: 'width 0.3s ease'
            }}></div>
          </div>
          <div style={{ fontSize: '11px', color: colors.textSecondary }}>
            <span style={{ fontWeight: 500 }}>{formatBytes(user.storageUsed)}</span> of {formatBytes(user.storageLimit)} used
          </div>
        </div>
      )}

      {user && collapsed && (
        <div style={{ padding: '8px 12px', flexShrink: 0 }}>
          <div style={{ width: '100%', height: '6px', backgroundColor: colors.activeBg, borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{
              width: `${Math.min(storagePercentage, 100)}%`,
              height: '100%',
              backgroundColor: storagePercentage > 90 ? '#d13438' : storagePercentage > 75 ? '#f7b500' : '#0078d4',
              transition: 'width 0.3s ease'
            }}></div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Sidebar;

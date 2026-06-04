import useNavigation from '../../../hooks/useNavigation';
import useLayoutStore from '../../../store/useLayoutStore';
import SidebarNavItem from './SidebarNavItem';
import SidebarSection from './SidebarSection';
import SidebarFooter from './SidebarFooter';

export default function DynamicSidebar() {
  const { sections, isEmpty } = useNavigation();
  const sidebarCollapsed = useLayoutStore((s) => s.sidebarCollapsed);

  if (isEmpty) {
    return (
      <p className="px-3 text-xs text-[var(--shell-sidebar-text-muted)]">
        No navigation available for your role.
      </p>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      <nav className="flex-1 space-y-5 overflow-y-auto custom-scrollbar pr-1">
        {sections.map((section) => {
          const SectionIcon = section.icon;
          return (
            <SidebarSection
              key={section.id}
              icon={SectionIcon}
              label={section.label}
              collapsed={sidebarCollapsed}
            >
              {section.items.map((item) => (
                <SidebarNavItem
                  key={item.id}
                  to={item.path}
                  icon={item.icon}
                  label={item.label}
                  end={item.end}
                  collapsed={sidebarCollapsed}
                />
              ))}
            </SidebarSection>
          );
        })}
      </nav>
      <SidebarFooter collapsed={sidebarCollapsed} />
    </div>
  );
}

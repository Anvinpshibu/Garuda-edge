import usePermission from './usePermission';
import { getFlatNavigationItems, getNavigationForRole } from '../rbac/navigation';

export default function useNavigation() {
  const { role, hasPermission } = usePermission();

  const sections = role
    ? getNavigationForRole(role, hasPermission)
    : [];

  const flatItems = role
    ? getFlatNavigationItems(role, hasPermission)
    : [];

  return {
    role,
    sections,
    flatItems,
    isEmpty: sections.length === 0,
  };
}

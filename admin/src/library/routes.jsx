import { PERMISSIONS as P, pickText } from '../auth/permissions.js';
import { RequirePermission } from '../auth/guards.jsx';
import { EditPage } from './EditPage.jsx';
import { RegionForm } from './forms/RegionForm.jsx';
import { LocationForm } from './forms/LocationForm.jsx';
import { CategoryForm } from './forms/CategoryForm.jsx';
import { CommunityForm } from './forms/CommunityForm.jsx';
import { SourceForm } from './forms/SourceForm.jsx';
import { ProfileForm } from './forms/ProfileForm.jsx';
import { FactForm } from './forms/FactForm.jsx';
import { LanguageReviewPanel } from './LanguageReviewPanel.jsx';
import { RegionsList, LocationsList, CategoriesList, CommunitiesList, ProfilesList, FactsList, SourcesList } from './ListPages.jsx';

const guard = (el) => <RequirePermission permission={P.CONTENT_READ}>{el}</RequirePermission>;
const edit = (props) => guard(<EditPage {...props} />);

export const libraryRoutes = [
  { path: 'library/regions', element: guard(<RegionsList />) },
  { path: 'library/regions/:id', element: edit({ resource: 'regions', basePath: '/library/regions', titleNew: 'New region', titleEdit: (i) => pickText(i.translations), writePermission: P.CONTENT_MANAGE, renderForm: (p) => <RegionForm {...p} /> }) },
  { path: 'library/locations', element: guard(<LocationsList />) },
  { path: 'library/locations/:id', element: edit({ resource: 'locations', basePath: '/library/locations', titleNew: 'New location', titleEdit: (i) => pickText(i.translations), writePermission: P.CONTENT_MANAGE, renderForm: (p) => <LocationForm {...p} /> }) },
  { path: 'library/categories', element: guard(<CategoriesList />) },
  { path: 'library/categories/:id', element: edit({ resource: 'categories', basePath: '/library/categories', titleNew: 'New category', titleEdit: (i) => pickText(i.translations), writePermission: P.CONTENT_MANAGE, renderForm: (p) => <CategoryForm {...p} /> }) },
  { path: 'library/communities', element: guard(<CommunitiesList />) },
  { path: 'library/communities/:id', element: edit({ resource: 'communities', basePath: '/library/communities', titleNew: 'New community', titleEdit: (i) => pickText(i.translations), writePermission: P.CONTENT_MANAGE, renderForm: (p) => <CommunityForm {...p} /> }) },
  { path: 'library/profiles', element: guard(<ProfilesList />) },
  { path: 'library/profiles/:id', element: edit({ resource: 'profiles', basePath: '/library/profiles', titleNew: 'New community profile', titleEdit: (i) => `Profile: ${pickText(i.community?.translations)}`, writePermission: P.CONTENT_WRITE, editorial: true, renderForm: (p) => <ProfileForm {...p} /> }) },
  { path: 'library/facts', element: guard(<FactsList />) },
  { path: 'library/facts/:id', element: edit({ resource: 'facts', basePath: '/library/facts', titleNew: 'New cultural fact', titleEdit: (i) => pickText(i.translations, 'title'), writePermission: P.CONTENT_WRITE, editorial: true, renderForm: (p) => <FactForm {...p} />, renderSide: (p) => <LanguageReviewPanel resource="facts" {...p} /> }) },
  { path: 'library/sources', element: guard(<SourcesList />) },
  { path: 'library/sources/:id', element: edit({ resource: 'sources', basePath: '/library/sources', titleNew: 'New reference', titleEdit: (i) => i.title, writePermission: P.CONTENT_WRITE, renderForm: (p) => <SourceForm {...p} /> }) },
];

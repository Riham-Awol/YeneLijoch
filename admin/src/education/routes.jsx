import { PERMISSIONS as P, pickText } from '../auth/permissions.js';
import { RequirePermission } from '../auth/guards.jsx';
import { educationService } from '../services/libraryService.js';
import { EditPage } from '../library/EditPage.jsx';
import { LanguageReviewPanel } from '../library/LanguageReviewPanel.jsx';
import { VocabularyForm } from './VocabularyForm.jsx';
import { VocabularyList, QuizzesList, GamesList } from './lists.jsx';
import { ActivityEditorPage } from './ActivityEditorPage.jsx';

const guard = (el) => <RequirePermission permission={P.CONTENT_READ}>{el}</RequirePermission>;

export const educationRoutes = [
  { path: 'education/vocabulary', element: guard(<VocabularyList />) },
  {
    path: 'education/vocabulary/:id',
    element: guard(
      <EditPage
        service={educationService}
        resource="vocabulary"
        basePath="/education/vocabulary"
        titleNew="New word"
        titleEdit={(i) => pickText(i.translations, 'word')}
        writePermission={P.EDUCATION_MANAGE}
        editorial="education"
        renderForm={(p) => <VocabularyForm {...p} />}
        renderSide={(p) => <LanguageReviewPanel service={educationService} resource="vocabulary" {...p} />}
      />,
    ),
  },
  { path: 'education/quizzes', element: guard(<QuizzesList />) },
  { path: 'education/quizzes/:id', element: guard(<ActivityEditorPage key="quiz" kind="quiz" />) },
  { path: 'education/games', element: guard(<GamesList />) },
  { path: 'education/games/:id', element: guard(<ActivityEditorPage key="game" kind="game" />) },
];

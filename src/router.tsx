import { createBrowserRouter } from 'react-router';
import { AppLayout } from './components/layout/app-layout.tsx';
import { CaseListPage } from './pages/case-list-page.tsx';
import { CasePage } from './pages/case-page.tsx';
import { HomePage } from './pages/home-page.tsx';
import { MapPage } from './pages/map-page.tsx';
import { NotFoundPage } from './pages/not-found-page.tsx';
import { ReviewPage } from './pages/review-page.tsx';
import { StagePage } from './pages/stage-page.tsx';
import { TopicPage } from './pages/topic-page.tsx';

export const router = createBrowserRouter(
  [
    {
      element: <AppLayout />,
      children: [
        { index: true, element: <HomePage /> },
        { path: 'map', element: <MapPage /> },
        { path: 'stage/:stageId', element: <StagePage /> },
        { path: 'topic/:id', element: <TopicPage /> },
        { path: 'cases', element: <CaseListPage /> },
        { path: 'case/:id', element: <CasePage /> },
        { path: 'review', element: <ReviewPage /> },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' },
);

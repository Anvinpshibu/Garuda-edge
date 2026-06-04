import { Suspense } from 'react';
import { PageLoadingState } from './PageStates';

export default function PageContainer({ children, className = '' }) {
  return (
    <div className={`max-w-7xl mx-auto w-full ${className}`}>
      <Suspense fallback={<PageLoadingState />}>{children}</Suspense>
    </div>
  );
}

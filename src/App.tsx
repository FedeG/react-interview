import { AppHeader } from './components/AppHeader';
import { useTheme } from './hooks/useTheme';

function App() {
  const { resolvedTheme, toggleTheme } = useTheme();

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <AppHeader resolvedTheme={resolvedTheme} onToggleTheme={toggleTheme} />
      <div className="grid flex-1 md:grid-cols-[18rem_1fr]">
        <aside className="border-b border-neutral-200 p-4 md:border-r md:border-b-0 dark:border-neutral-800">
          <h2 className="text-sm font-semibold tracking-wide text-neutral-500 uppercase dark:text-neutral-400">
            My Lists
          </h2>
          <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-400">
            Lists will appear here.
          </p>
        </aside>
        <main className="min-w-0 p-4 md:p-6">
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Select a list to view its items.
          </p>
        </main>
      </div>
    </div>
  );
}

export default App;

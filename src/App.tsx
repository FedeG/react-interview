import { AppHeader } from './components/AppHeader';
import { Sidebar } from './components/Sidebar';
import { useTheme } from './hooks/useTheme';
import { useTodoLists } from './hooks/useTodoLists';

function App() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const {
    lists,
    selectedListId,
    selectedList,
    status,
    error,
    refresh,
    createList,
    selectList,
  } = useTodoLists();

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <AppHeader resolvedTheme={resolvedTheme} onToggleTheme={toggleTheme} />
      <div className="grid flex-1 md:grid-cols-[18rem_1fr]">
        <aside className="border-b border-neutral-200 p-4 md:border-r md:border-b-0 dark:border-neutral-800">
          <Sidebar
            lists={lists}
            selectedListId={selectedListId}
            status={status}
            error={error}
            onSelectList={selectList}
            onCreateList={createList}
            onRefresh={refresh}
          />
        </aside>
        <main className="min-w-0 p-4 md:p-6">
          {selectedList !== null ? (
            <h2 className="text-lg font-semibold">{selectedList.name}</h2>
          ) : (
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Select a list to view its items.
            </p>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;

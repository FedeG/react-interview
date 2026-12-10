import { AppHeader } from './components/AppHeader';
import { Sidebar } from './components/Sidebar';
import { TodoListPanel } from './components/TodoListPanel';
import { useTheme } from './hooks/useTheme';
import { useTodoItems } from './hooks/useTodoItems';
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
    renameList,
    removeList,
    selectList,
  } = useTodoLists();
  const {
    items,
    status: itemsStatus,
    error: itemsError,
    isRefreshing,
    refresh: refreshItems,
    completeAll,
    addItem,
    updateItem,
    toggleItem,
    removeItem,
  } = useTodoItems(selectedList?.id ?? null);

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
            <TodoListPanel
              list={selectedList}
              items={items}
              status={itemsStatus}
              error={itemsError}
              isRefreshing={isRefreshing}
              onRefresh={refreshItems}
              onCompleteAll={completeAll}
              onAddItem={addItem}
              onUpdateItem={updateItem}
              onToggleItem={toggleItem}
              onDeleteItem={removeItem}
              onRenameList={renameList}
              onDeleteList={removeList}
            />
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

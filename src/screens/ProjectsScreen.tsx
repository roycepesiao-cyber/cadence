import { useEffect, useRef, useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCorners,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  CaretLeftIcon,
  CaretRightIcon,
  CheckCircleIcon,
  CircleDashedIcon,
  ClockIcon,
  DotsSixVerticalIcon,
  PencilSimpleIcon,
  PlusIcon,
  TrashIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react';
import { Calendar, CheckSquare, FolderKanban, Plus, Search, X } from 'lucide-react';
import { ProjectModal } from '../components/ProjectModal';
import { TaskDetailModal } from '../components/TaskDetailModal';
import { TASK_LABELS } from '../data/constants';
import { useApp } from '../context/AppContext';
import { getTodayKey } from '../lib/storage';
import { KanbanStatus, KanbanTask, Project, TaskPriority } from '../types/cadence';

const COLUMNS: { key: KanbanStatus; label: string }[] = [
  { key: 'todo', label: 'To Do' },
  { key: 'doing', label: 'In Progress' },
  { key: 'done', label: 'Done' },
];

const PRIORITY_STYLES: Record<string, string> = {
  high: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
  medium: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  low: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
};

interface KanbanCardProps {
  task: KanbanTask;
  colIdx: number;
  onOpenDetail: (task: KanbanTask) => void;
  onMove: (taskId: string, nextStatus: KanbanStatus) => void;
  onDelete: (taskId: string) => void;
}

function KanbanCard({ task, colIdx, onOpenDetail, onMove, onDelete }: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
  });

  const subtasks = task.subtasks ?? [];
  const subDone = subtasks.filter((s) => s.done).length;
  const labels = task.labels ?? [];
  const priority = task.priority ?? 'medium';
  const isOverdue = Boolean(
    task.due_date && task.status !== 'done' && task.due_date < getTodayKey()
  );

  return (
    <div
      ref={setNodeRef}
      className={`neu-card min-w-0 rounded-[16px] p-3.5 transition-opacity duration-150 ${
        isDragging ? 'opacity-35' : 'opacity-100'
      }`}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
              PRIORITY_STYLES[priority] ?? PRIORITY_STYLES.medium
            }`}
          >
            {priority}
          </span>
          {labels.slice(0, 2).map((lbl) => (
            <span
              key={lbl}
              className="rounded-full bg-accent/12 px-2 py-0.5 text-[10px] font-bold text-accent"
            >
              {lbl}
            </span>
          ))}
        </div>

        <button
          type="button"
          aria-label={`Drag "${task.title}"`}
          className="flex h-7 w-7 shrink-0 cursor-grab items-center justify-center rounded-lg text-subink hover:bg-muted hover:text-ink active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <DotsSixVerticalIcon className="h-4 w-4" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => onOpenDetail(task)}
        className="block w-full text-left"
      >
        <p className="text-[15px] font-bold leading-snug text-ink hover:text-accent">
          {task.title}
        </p>
        {task.description && (
          <p className="mt-1 line-clamp-2 text-[12px] text-subink">
            {task.description}
          </p>
        )}
      </button>

      {(subtasks.length > 0 || task.due_date) && (
        <div className="mt-2.5 space-y-1.5">
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-subink">
            {subtasks.length > 0 && (
              <span className="inline-flex items-center gap-1 tabular-nums">
                <CheckSquare className="h-3.5 w-3.5 text-win" />
                {subDone}/{subtasks.length} subtasks
              </span>
            )}
            {task.due_date && (
              <span
                className={`inline-flex items-center gap-1 tabular-nums ${
                  isOverdue ? 'font-bold text-danger' : ''
                }`}
              >
                <Calendar className={`h-3.5 w-3.5 ${isOverdue ? 'text-danger' : 'text-accent'}`} />
                {isOverdue ? `Overdue · ${task.due_date}` : task.due_date}
              </span>
            )}
          </div>
          {subtasks.length > 0 && (
            <div className="neu-inset h-1 w-full overflow-hidden rounded-full">
              <div
                className="h-full rounded-full bg-win transition-[width]"
                style={{ width: `${Math.round((subDone / subtasks.length) * 100)}%` }}
              />
            </div>
          )}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-separator pt-2.5">
        <div className="flex items-center gap-1.5">
          {colIdx > 0 && (
            <button
              type="button"
              aria-label={`Move "${task.title}" to ${COLUMNS[colIdx - 1].label}`}
              onClick={() => onMove(task.id, COLUMNS[colIdx - 1].key)}
              className="neu-btn flex h-9 w-9 items-center justify-center rounded-[10px] text-subink hover:text-ink"
            >
              <CaretLeftIcon className="h-4 w-4" />
            </button>
          )}
          {colIdx < COLUMNS.length - 1 && (
            <button
              type="button"
              aria-label={`Move "${task.title}" to ${COLUMNS[colIdx + 1].label}`}
              onClick={() => onMove(task.id, COLUMNS[colIdx + 1].key)}
              className="neu-btn flex h-9 w-9 items-center justify-center rounded-[10px] text-win"
            >
              <CaretRightIcon className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label={`Edit "${task.title}"`}
            onClick={() => onOpenDetail(task)}
            className="neu-btn flex h-9 w-9 items-center justify-center rounded-[10px] text-subink hover:text-ink"
          >
            <PencilSimpleIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={`Delete "${task.title}"`}
            onClick={() => onDelete(task.id)}
            className="neu-btn flex h-9 w-9 items-center justify-center rounded-[10px] text-subink hover:text-danger"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

interface KanbanColumnProps {
  col: { key: KanbanStatus; label: string };
  colIdx: number;
  items: KanbanTask[];
  onQuickAdd: (status: KanbanStatus, title: string) => void;
  onOpenDetail: (task: KanbanTask) => void;
  onMove: (taskId: string, nextStatus: KanbanStatus) => void;
  onDelete: (taskId: string) => void;
}

function KanbanColumn({
  col,
  colIdx,
  items,
  onQuickAdd,
  onOpenDetail,
  onMove,
  onDelete,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: col.key });
  const [inlineText, setInlineText] = useState('');

  const handleInlineAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inlineText.trim()) return;
    onQuickAdd(col.key, inlineText);
    setInlineText('');
  };

  return (
    <section
      ref={setNodeRef}
      aria-label={col.label}
      className={`kanban-track flex min-w-0 flex-col rounded-[20px] p-3.5 transition-colors duration-150 ${
        isOver ? 'ring-2 ring-accent' : ''
      }`}
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <h2 className="flex items-center gap-1.5 text-[15px] font-bold text-ink">
          {col.key === 'todo' && <CircleDashedIcon className="h-4 w-4 text-subink" weight="bold" />}
          {col.key === 'doing' && <ClockIcon className="h-4 w-4 text-accent" weight="bold" />}
          {col.key === 'done' && <CheckCircleIcon className="h-4 w-4 text-win" weight="fill" />}
          <span>{col.label}</span>
        </h2>
        <span className="text-[13px] font-bold tabular-nums text-subink">
          {items.length}
        </span>
      </div>

      <div className="flex-1 space-y-3">
        {items.length === 0 ? (
          <p className="py-6 text-center text-[13px] font-medium text-subink">
            {isOver ? 'Drop task here' : 'No tasks yet'}
          </p>
        ) : (
          items.map((task) => (
            <KanbanCard
              key={task.id}
              task={task}
              colIdx={colIdx}
              onOpenDetail={onOpenDetail}
              onMove={onMove}
              onDelete={onDelete}
            />
          ))
        )}
      </div>

      <form onSubmit={handleInlineAdd} className="mt-3 flex min-w-0 gap-1.5 pt-2">
        <input
          type="text"
          value={inlineText}
          onChange={(e) => setInlineText(e.target.value)}
          placeholder={`+ Add to ${col.label}...`}
          aria-label={`Add task to ${col.label}`}
          className="neu-inset min-h-[38px] w-full min-w-0 flex-1 rounded-[12px] px-3 text-[13px] text-ink outline-none focus:ring-2 focus:ring-accent"
        />
        {inlineText.trim() && (
          <button
            type="submit"
            aria-label={`Submit task to ${col.label}`}
            className="coquette-btn flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[12px]"
          >
            <PlusIcon className="h-4 w-4" weight="bold" />
          </button>
        )}
      </form>
    </section>
  );
}

export function ProjectsScreen() {
  const {
    projects,
    kanban,
    addProject,
    updateProject,
    deleteProject,
    addKanbanTask,
    updateKanbanTask,
    moveKanbanTask,
    deleteKanbanTask,
  } = useApp();

  const [activeProjectId, setActiveProjectId] = useState<string>(projects[0]?.id ?? '');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<KanbanTask | null>(null);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [labelFilter, setLabelFilter] = useState<string>('all');
  const [overdueOnly, setOverdueOnly] = useState(false);
  const lastProjectTapRef = useRef<{ id: string; time: number }>({ id: '', time: 0 });

  useEffect(() => {
    if (projects.length === 0) {
      setActiveProjectId('');
    } else if (!projects.some((p) => p.id === activeProjectId)) {
      setActiveProjectId(projects[0].id);
    }
  }, [activeProjectId, projects]);

  const currentProject = projects.find((p) => p.id === activeProjectId) ?? projects[0] ?? null;

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor)
  );

  const todayKey = getTodayKey();
  const projectTasks = kanban.filter((t) => t.project_key === (currentProject?.id ?? ''));
  const filteredTasks = projectTasks.filter((t) => {
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const hay = `${t.title} ${t.description ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (priorityFilter !== 'all' && (t.priority ?? 'medium') !== priorityFilter) {
      return false;
    }
    if (labelFilter !== 'all' && !(t.labels ?? []).includes(labelFilter)) {
      return false;
    }
    if (overdueOnly) {
      if (!t.due_date || t.status === 'done' || t.due_date >= todayKey) return false;
    }
    return true;
  });
  const hasActiveFilter =
    Boolean(searchQuery.trim()) ||
    priorityFilter !== 'all' ||
    labelFilter !== 'all' ||
    overdueOnly;
  const activeDraggedTask = projectTasks.find((t) => t.id === activeTaskId) ?? null;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveTaskId(String(event.active.id));
  };

  const handleDragCancel = () => {
    setActiveTaskId(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTaskId(null);

    if (!over) return;
    const overId = String(over.id) as KanbanStatus;
    if (!COLUMNS.some((c) => c.key === overId)) return;

    const draggedTask = projectTasks.find((t) => t.id === String(active.id));
    if (!draggedTask || draggedTask.status === overId) return;

    moveKanbanTask(draggedTask.id, overId);
  };

  const handleAddTopTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !currentProject) return;
    addKanbanTask(currentProject.id, newTaskTitle, 'todo');
    setNewTaskTitle('');
  };

  return (
    <div className="mx-auto max-w-[1120px]">
      <header className="flex flex-col gap-4 px-0.5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-[31px] font-bold leading-tight tracking-[-0.015em] text-ink sm:text-[35px]">
            Projects
          </h1>
          <p className="mt-1 text-[14px] font-semibold text-subink">
            {currentProject?.description || 'Create boards, organize tasks, and track subtasks (+50 XP on Done)'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingProject(null);
            setProjectModalOpen(true);
          }}
          className="larpr-cta inline-flex min-h-[42px] shrink-0 items-center gap-1.5 self-start whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-bold sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>New Project</span>
        </button>
      </header>

      {projects.length === 0 ? (
        <div className="neu-card mt-8 rounded-[24px] p-10 text-center">
          <div className="neu-inset mx-auto flex h-14 w-14 items-center justify-center rounded-[18px] text-accent">
            <FolderKanban className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-serif text-[24px] font-bold text-ink">
            No projects yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-[14px] font-medium text-subink">
            Create your first project board to organize tasks, priorities, due dates, and subtasks.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingProject(null);
              setProjectModalOpen(true);
            }}
            className="larpr-cta mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 py-2.5 text-[14px] font-bold"
          >
            <Plus className="h-4 w-4" />
            <span>Create First Project</span>
          </button>
        </div>
      ) : (
        <>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {projects.map((proj) => {
              const active = proj.id === currentProject?.id;
              return (
                <button
                  key={proj.id}
                  type="button"
                  title="Double-tap or double-click to edit project"
                  onClick={() => {
                    const now = Date.now();
                    if (
                      lastProjectTapRef.current.id === proj.id &&
                      now - lastProjectTapRef.current.time < 350
                    ) {
                      lastProjectTapRef.current = { id: '', time: 0 };
                      setActiveProjectId(proj.id);
                      setEditingProject(proj);
                      setProjectModalOpen(true);
                      return;
                    }
                    lastProjectTapRef.current = { id: proj.id, time: now };
                    setActiveProjectId(proj.id);
                  }}
                  onDoubleClick={() => {
                    lastProjectTapRef.current = { id: '', time: 0 };
                    setActiveProjectId(proj.id);
                    setEditingProject(proj);
                    setProjectModalOpen(true);
                  }}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-bold transition-colors ${
                    active
                      ? 'larpr-cta'
                      : 'neu-btn text-subink hover:text-ink'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: proj.color }}
                  />
                  <span>{proj.name}</span>
                </button>
              );
            })}

            {currentProject && (
              <button
                type="button"
                onClick={() => {
                  setEditingProject(currentProject);
                  setProjectModalOpen(true);
                }}
                aria-label={`Edit ${currentProject.name}`}
                className="neu-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 text-[12px] font-bold text-subink hover:text-ink"
              >
                <PencilSimpleIcon className="h-3.5 w-3.5" />
                <span>Edit Project</span>
              </button>
            )}
          </div>

          <form
            onSubmit={handleAddTopTask}
            className="neu-card mt-5 flex gap-2 rounded-[18px] p-2.5"
          >
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder={`Add task to ${currentProject?.name ?? 'project'}...`}
              aria-label="New task title"
              className="neu-inset min-h-[44px] w-full min-w-0 flex-1 rounded-[12px] px-3.5 py-2 text-base font-medium text-ink outline-none focus:ring-2 focus:ring-accent"
            />
            <button
              type="submit"
              className="larpr-cta inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-5 py-2 text-[14px] font-bold"
            >
              <PlusIcon className="h-4 w-4 shrink-0" weight="bold" />
              <span>Add Task</span>
            </button>
          </form>

          {projectTasks.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <div className="relative min-w-[170px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subink" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter tasks..."
                  aria-label="Filter project tasks"
                  className="neu-inset h-9 w-full rounded-[10px] pl-9 pr-3 text-[13px] font-medium text-ink outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div className="neu-inset inline-flex h-9 items-center rounded-[10px] p-0.5">
                {(['all', 'high', 'medium', 'low'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriorityFilter(p)}
                    className={`flex h-full items-center rounded-[8px] px-2.5 text-[13px] font-bold capitalize transition-colors ${
                      priorityFilter === p ? 'neu-card text-ink' : 'text-subink hover:text-ink'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <select
                value={labelFilter}
                onChange={(e) => setLabelFilter(e.target.value)}
                aria-label="Filter by label"
                className="neu-inset h-9 rounded-[10px] px-2.5 py-1 text-[13px] font-bold leading-normal text-ink outline-none"
              >
                <option value="all">All labels</option>
                {TASK_LABELS.map((lbl) => (
                  <option key={lbl} value={lbl}>
                    {lbl}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setOverdueOnly((v) => !v)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-[10px] px-3 text-[13px] font-bold transition-colors ${
                  overdueOnly
                    ? 'bg-danger/15 text-danger ring-1 ring-danger/40'
                    : 'neu-btn text-subink hover:text-ink'
                }`}
              >
                <WarningCircleIcon className="h-4 w-4" weight={overdueOnly ? 'fill' : 'regular'} />
                <span>Overdue</span>
              </button>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setPriorityFilter('all');
                    setLabelFilter('all');
                    setOverdueOnly(false);
                  }}
                  className="neu-btn inline-flex h-9 items-center gap-1 rounded-[10px] px-3 text-[13px] font-bold text-subink hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          )}

          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragCancel={handleDragCancel}
            onDragEnd={handleDragEnd}
          >
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {COLUMNS.map((col, colIdx) => {
                const items = filteredTasks.filter((t) => t.status === col.key);
                return (
                  <KanbanColumn
                    key={col.key}
                    col={col}
                    colIdx={colIdx}
                    items={items}
                    onQuickAdd={(status, title) => {
                      if (currentProject) addKanbanTask(currentProject.id, title, status);
                    }}
                    onOpenDetail={(task) => setEditingTask(task)}
                    onMove={moveKanbanTask}
                    onDelete={deleteKanbanTask}
                  />
                );
              })}
            </div>

            <DragOverlay
              dropAnimation={{
                duration: 180,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {activeDraggedTask ? (
                <div className="neu-card cursor-grabbing rounded-[16px] p-3.5 shadow-elevate ring-2 ring-accent">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[15px] font-bold leading-snug text-ink">
                      {activeDraggedTask.title}
                    </p>
                    <DotsSixVerticalIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  </div>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </>
      )}

      <TaskDetailModal
        task={editingTask}
        onClose={() => setEditingTask(null)}
        onUpdate={updateKanbanTask}
        onDelete={deleteKanbanTask}
      />

      <ProjectModal
        open={projectModalOpen}
        project={editingProject}
        canDelete={true}
        onClose={() => setProjectModalOpen(false)}
        onSave={(data) => {
          if (editingProject) {
            updateProject(editingProject.id, data);
          } else {
            const createdId = addProject(data);
            setActiveProjectId(createdId);
          }
        }}
        onDelete={() => {
          if (editingProject) deleteProject(editingProject.id);
        }}
      />
    </div>
  );
}

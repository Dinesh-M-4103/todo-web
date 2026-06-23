import * as React from 'react';
import { useMomentumStore } from '@/store/useMomentumStore';
import type { Task, SubTask, TaskCategory, TaskPriority, TaskRecurring } from '@/types';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Dialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Progress } from '@/components/ui/Progress';
import { CATEGORIES, PRIORITIES, RECURRING_OPTIONS } from '@/constants';
import { cn } from '@/utils/cn';
import {
  Search,
  Plus,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Edit2,
  Trash2,
  Copy,
  GripVertical,
  ListTodo,
  Calendar,
  Clock,
  RefreshCw,
  X,
  Sparkles
} from 'lucide-react';

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { format } from 'date-fns';

const getTodayDateStr = () => format(new Date(), 'yyyy-MM-dd');

// --- Drag and Drop Sortable Task Item Component ---
interface SortableTaskItemProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onToggle: (id: string) => void;
  isDraggingEnabled: boolean;
}

function SortableTaskItem({
  task,
  onEdit,
  onDelete,
  onDuplicate,
  onToggle,
  isDraggingEnabled
}: SortableTaskItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: task.id, disabled: !isDraggingEnabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : 1
  };

  const [isExpanded, setIsExpanded] = React.useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = React.useState('');
  
  const { addSubtask, toggleSubtaskComplete, deleteSubtask } = useMomentumStore();

  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
  const totalSubtasks = task.subtasks.length;
  const subtaskProgress = totalSubtasks > 0 ? (completedSubtasks / totalSubtasks) * 100 : 0;

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    addSubtask(task.id, newSubtaskTitle.trim());
    setNewSubtaskTitle('');
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm shadow-sm transition-all duration-300",
        task.completed && "opacity-75 bg-secondary/20 border-transparent",
        isDragging && "shadow-lg border-primary/40 bg-card"
      )}
    >
      <div className="flex items-center justify-between p-4 sm:p-5">
        <div className="flex items-center gap-3 overflow-hidden mr-2">
          {/* Drag Handle */}
          {isDraggingEnabled && (
            <button
              {...attributes}
              {...listeners}
              className="text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing p-1 rounded hover:bg-secondary shrink-0"
              aria-label="Drag to reorder"
            >
              <GripVertical className="h-4 w-4" />
            </button>
          )}

          {/* Toggle Checkbox */}
          <button
            onClick={() => onToggle(task.id)}
            className={cn(
              "h-5.5 w-5.5 rounded-lg border flex items-center justify-center shrink-0 transition-all active:scale-90",
              task.completed
                ? "bg-primary border-primary text-white"
                : "border-input bg-transparent hover:border-primary/50"
            )}
          >
            {task.completed && <CheckSquare className="h-3.5 w-3.5 fill-white text-primary" />}
          </button>

          {/* Title and Category */}
          <div className="flex flex-col text-left overflow-hidden">
            <span
              className={cn(
                "text-sm sm:text-base font-bold text-foreground truncate cursor-pointer",
                task.completed && "line-through text-muted-foreground"
              )}
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {task.title}
            </span>
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
              <Badge variant="secondary" className="px-1.5 py-0 rounded text-[9px] font-extrabold uppercase">
                {task.category}
              </Badge>
              <span className="text-[10px] font-semibold text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3 shrink-0" />
                {task.dueDate}
              </span>
              {task.estimatedMinutes > 0 && (
                <span className="text-[10px] font-semibold text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3 shrink-0" />
                  {task.estimatedMinutes}m
                </span>
              )}
              {task.recurring !== 'None' && (
                <span className="text-[9px] font-bold text-primary flex items-center gap-0.5 bg-primary/10 border border-primary/20 px-1 rounded uppercase">
                  <RefreshCw className="h-2.5 w-2.5 shrink-0" />
                  {task.recurring}
                </span>
              )}
              {totalSubtasks > 0 && (
                <span className="text-[10px] font-bold text-primary/80 flex items-center gap-1">
                  <ListTodo className="h-3 w-3 shrink-0" />
                  {completedSubtasks}/{totalSubtasks} Subtasks
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <Badge
            variant={task.priority === 'High' ? 'high' : task.priority === 'Medium' ? 'medium' : 'low'}
            className="px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase mr-1"
          >
            {task.priority}
          </Badge>
          
          <Button variant="ghost" size="icon" onClick={() => onDuplicate(task.id)} className="h-8 w-8 rounded-lg" title="Duplicate Task">
            <Copy className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onEdit(task)} className="h-8 w-8 rounded-lg" title="Edit Task">
            <Edit2 className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onDelete(task.id)} className="h-8 w-8 rounded-lg text-rose-500 hover:bg-rose-500/10 hover:text-rose-600" title="Delete Task">
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsExpanded(!isExpanded)}
            className="h-8 w-8 rounded-lg"
          >
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Expanded Subtasks & Description Area */}
      {isExpanded && (
        <div className="border-t border-border/20 p-4 sm:p-5 bg-card/10 rounded-b-2xl text-left flex flex-col gap-4 animate-in fade-in duration-200">
          {task.description && (
            <div className="flex flex-col gap-1">
              <span className="text-xs font-bold text-muted-foreground uppercase">Description</span>
              <p className="text-xs sm:text-sm text-foreground leading-relaxed">
                {task.description}
              </p>
            </div>
          )}

          {/* Subtasks Section */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-1">
                <ListTodo className="h-3.5 w-3.5 text-primary" />
                Subtasks
              </span>
              {totalSubtasks > 0 && (
                <span className="text-[10px] font-bold text-muted-foreground">
                  {Math.round(subtaskProgress)}% Completed
                </span>
              )}
            </div>

            {totalSubtasks > 0 && (
              <Progress value={subtaskProgress} className="h-1.5 mb-2" />
            )}

            {/* Subtasks List */}
            <div className="flex flex-col gap-1.5 max-w-full">
              {task.subtasks.map((sub) => (
                <div
                  key={sub.id}
                  className={cn(
                    "flex items-center justify-between p-2 rounded-xl border border-border/10 bg-card/45 hover:bg-secondary/15 transition-all text-xs",
                    sub.completed && "opacity-75"
                  )}
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <button
                      onClick={() => toggleSubtaskComplete(task.id, sub.id)}
                      className={cn(
                        "h-4 w-4 rounded border flex items-center justify-center shrink-0 transition-all",
                        sub.completed ? "bg-primary border-primary text-white" : "border-input bg-transparent"
                      )}
                    >
                      {sub.completed && <CheckSquare className="h-3 w-3 fill-white text-primary" />}
                    </button>
                    <span className={cn("font-semibold text-foreground truncate", sub.completed && "line-through text-muted-foreground")}>
                      {sub.title}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteSubtask(task.id, sub.id)}
                    className="h-6 w-6 rounded-md hover:bg-rose-500/10 text-rose-500"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Subtask Add Form */}
            <form onSubmit={handleAddSubtask} className="flex gap-2 mt-2">
              <input
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                placeholder="Add new subtask..."
                className="flex-1 bg-secondary/40 border border-border/30 rounded-xl px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent font-medium"
              />
              <Button type="submit" size="sm" className="h-8 rounded-xl px-3 text-xs shadow-sm">
                Add
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// --- Main Page Component ---
export function TasksPage() {
  const {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    duplicateTask,
    toggleTaskComplete,
    reorderTasks
  } = useMomentumStore();

  // Filters State
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<string>('All');
  const [selectedPriority, setSelectedPriority] = React.useState<string>('All');
  const [selectedStatus, setSelectedStatus] = React.useState<string>('Pending'); // default to pending
  const [sortBy, setSortBy] = React.useState<string>('DueDate'); // default sorting

  // Modal Dialogs State
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [isEditOpen, setIsEditOpen] = React.useState(false);
  const [selectedTaskForEdit, setSelectedTaskForEdit] = React.useState<Task | null>(null);

  // Form Fields
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [category, setCategory] = React.useState<TaskCategory>('Coding');
  const [priority, setPriority] = React.useState<TaskPriority>('Medium');
  const [dueDate, setDueDate] = React.useState(getTodayDateStr());
  const [recurring, setRecurring] = React.useState<TaskRecurring>('None');
  const [estimatedMinutes, setEstimatedMinutes] = React.useState(0);
  const [subtasksInput, setSubtasksInput] = React.useState<string[]>([]);
  const [subtaskText, setSubtaskText] = React.useState('');

  // Sensors for Drag and Drop
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8 // Start dragging only after 8px movement (allows click propagation)
      }
    })
  );

  // Set default form state for create
  const resetCreateForm = () => {
    setTitle('');
    setDescription('');
    setCategory('Coding');
    setPriority('Medium');
    setDueDate(getTodayDateStr());
    setRecurring('None');
    setEstimatedMinutes(0);
    setSubtasksInput([]);
    setSubtaskText('');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      dueDate,
      recurring,
      estimatedMinutes,
      subtasks: subtasksInput
    });
    setIsCreateOpen(false);
    resetCreateForm();
  };

  const openEditModal = (task: Task) => {
    setSelectedTaskForEdit(task);
    setTitle(task.title);
    setDescription(task.description);
    setCategory(task.category);
    setPriority(task.priority);
    setDueDate(task.dueDate);
    setRecurring(task.recurring);
    setEstimatedMinutes(task.estimatedMinutes);
    setIsEditOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskForEdit || !title.trim()) return;
    updateTask(selectedTaskForEdit.id, {
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      dueDate,
      recurring,
      estimatedMinutes
    });
    setIsEditOpen(false);
    setSelectedTaskForEdit(null);
    resetCreateForm();
  };

  // Inline Subtask Accumulation in Form
  const handleAddFormSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subtaskText.trim()) return;
    setSubtasksInput([...subtasksInput, subtaskText.trim()]);
    setSubtaskText('');
  };

  const handleRemoveFormSubtask = (idx: number) => {
    setSubtasksInput(subtasksInput.filter((_, i) => i !== idx));
  };

  // Drag and Drop End Handler
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    // Find the relative index of items in the CURRENT filtered list
    const activeIndex = filteredTasks.findIndex((t) => t.id === active.id);
    const overIndex = filteredTasks.findIndex((t) => t.id === over.id);

    // Swap indexes in original store state
    const originalActiveIdx = tasks.findIndex((t) => t.id === active.id);
    const originalOverIdx = tasks.findIndex((t) => t.id === over.id);

    if (originalActiveIdx !== -1 && originalOverIdx !== -1) {
      const nextTasks = arrayMove(tasks, originalActiveIdx, originalOverIdx);
      reorderTasks(nextTasks);
    }
  };

  // Filters logic
  const filteredTasks = React.useMemo(() => {
    return tasks
      .filter((task) => {
        // Search Filter
        const matchesSearch =
          task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          task.description.toLowerCase().includes(searchQuery.toLowerCase());

        // Category Filter
        const matchesCategory = selectedCategory === 'All' || task.category === selectedCategory;

        // Priority Filter
        const matchesPriority = selectedPriority === 'All' || task.priority === selectedPriority;

        // Completion Status Filter
        const matchesStatus =
          selectedStatus === 'All' ||
          (selectedStatus === 'Completed' && task.completed) ||
          (selectedStatus === 'Pending' && !task.completed);

        return matchesSearch && matchesCategory && matchesPriority && matchesStatus;
      })
      .sort((a, b) => {
        // Custom order is preserved if sortBy is 'Custom' (default array order)
        if (sortBy === 'Title') return a.title.localeCompare(b.title);
        
        if (sortBy === 'DueDate') {
          return a.dueDate.localeCompare(b.dueDate) || a.title.localeCompare(b.title);
        }

        if (sortBy === 'Priority') {
          const priorityWeights = { High: 3, Medium: 2, Low: 1 };
          return (
            priorityWeights[b.priority] - priorityWeights[a.priority] ||
            a.dueDate.localeCompare(b.dueDate)
          );
        }
        
        return 0; // 'Custom' sorting maintains current array order
      });
  }, [tasks, searchQuery, selectedCategory, selectedPriority, selectedStatus, sortBy]);

  // Only enable drag-and-drop ordering when sortBy is 'Custom' and filters are relaxed
  // Reordering random subsets is mathematically confusing, so standard is custom sorting + active
  const isDraggingEnabled = sortBy === 'Custom';

  return (
    <div className="flex flex-col gap-6 text-left pb-10">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Task Engine</h1>
          <p className="text-sm text-muted-foreground font-semibold">
            Organize, prioritize, and structure your consistent routines.
          </p>
        </div>
        <Button
          onClick={() => {
            resetCreateForm();
            setIsCreateOpen(true);
          }}
          className="flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>New Task</span>
        </Button>
      </div>

      {/* Filter and Search Panel */}
      <Card className="glass-panel">
        <CardContent className="p-4 sm:p-5 flex flex-col gap-4">
          
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks by title or description..."
              className="w-full bg-secondary/50 border border-border/40 rounded-xl pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent font-medium"
            />
          </div>

          {/* Secondary Filters Row */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
            {/* Category Select */}
            <div className="flex flex-col gap-1.5 text-left">
              <label htmlFor="filter-category" className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">Category</label>
              <select
                id="filter-category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-secondary/40 border border-border/40 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-foreground"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority Select */}
            <div className="flex flex-col gap-1.5 text-left">
              <label htmlFor="filter-priority" className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">Priority</label>
              <select
                id="filter-priority"
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="bg-secondary/40 border border-border/40 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-foreground"
              >
                <option value="All">All Priorities</option>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            {/* Completion Status Select */}
            <div className="flex flex-col gap-1.5 text-left">
              <label htmlFor="filter-status" className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">Status</label>
              <select
                id="filter-status"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="bg-secondary/40 border border-border/40 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-foreground"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            {/* Sort Select */}
            <div className="flex flex-col gap-1.5 text-left">
              <label htmlFor="filter-sort" className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">Sort By</label>
              <select
                id="filter-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-secondary/40 border border-border/40 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-foreground"
              >
                <option value="DueDate">Due Date</option>
                <option value="Priority">Priority (High to Low)</option>
                <option value="Title">Alphabetical</option>
                <option value="Custom">Custom Order (Drag & Drop)</option>
              </select>
            </div>

            {/* Clear Filters Indicator */}
            <div className="flex items-end justify-start md:justify-end">
              {(searchQuery || selectedCategory !== 'All' || selectedPriority !== 'All' || selectedStatus !== 'Pending' || sortBy !== 'DueDate') && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    setSelectedPriority('All');
                    setSelectedStatus('Pending');
                    setSortBy('DueDate');
                  }}
                  className="text-xs font-bold text-muted-foreground hover:text-foreground h-9 rounded-xl"
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Task List (Sortable Drag & Drop or Static Grid) */}
      <div className="flex flex-col gap-3">
        {filteredTasks.length > 0 ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={filteredTasks} strategy={verticalListSortingStrategy}>
              <div className="flex flex-col gap-3.5">
                {filteredTasks.map((task) => (
                  <SortableTaskItem
                    key={task.id}
                    task={task}
                    onEdit={openEditModal}
                    onDelete={deleteTask}
                    onDuplicate={duplicateTask}
                    onToggle={toggleTaskComplete}
                    isDraggingEnabled={isDraggingEnabled}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <EmptyState
            icon={CheckSquare}
            title={tasks.length === 0 ? "You have no tasks yet!" : "No tasks match your filters!"}
            description={
              tasks.length === 0
                ? "Start building consistency. Click 'New Task' above to add your first chore."
                : "Try relaxing your search terms or filters to find what you're looking for."
            }
            actionLabel={tasks.length === 0 ? "Add a Task" : "View Pending Tasks"}
            onAction={
              tasks.length === 0
                ? () => setIsCreateOpen(true)
                : () => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    setSelectedPriority('All');
                    setSelectedStatus('Pending');
                    setSortBy('DueDate');
                  }
            }
          />
        )}
      </div>

      {/* --- CREATE TASK DIALOG MODAL --- */}
      <Dialog isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create New Task">
        <form onSubmit={handleCreateSubmit} className="flex flex-col gap-4 text-left font-sans">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="task-title" className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">Title *</label>
            <input
              id="task-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Code LeetCode daily problem"
              className="bg-secondary/40 border border-border/40 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-foreground font-semibold"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="task-description" className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">Description</label>
            <textarea
              id="task-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe details, references, and goals..."
              rows={3}
              className="bg-secondary/40 border border-border/40 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-foreground font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="task-category" className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">Category</label>
              <select
                id="task-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
                className="bg-secondary/40 border border-border/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-foreground font-bold"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="task-priority" className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">Priority</label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="bg-secondary/40 border border-border/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-foreground font-bold"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="task-due" className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">Due Date</label>
              <input
                id="task-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="bg-secondary/40 border border-border/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-foreground font-bold"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="task-minutes" className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">Est. Minutes</label>
              <input
                id="task-minutes"
                type="number"
                min="0"
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(parseInt(e.target.value) || 0)}
                className="bg-secondary/40 border border-border/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-foreground font-bold"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="task-recurring" className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">Recurring Status</label>
            <select
              id="task-recurring"
              value={recurring}
              onChange={(e) => setRecurring(e.target.value as TaskRecurring)}
              className="bg-secondary/40 border border-border/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-foreground font-bold"
            >
              {RECURRING_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'None' ? 'One-time Task' : `${opt} Routine`}
                </option>
              ))}
            </select>
          </div>

          {/* Subtask Accumulator */}
          <div className="flex flex-col gap-2 pt-2 border-t border-border/20">
            <span className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">
              Initial Subtasks
            </span>
            <div className="flex gap-2">
              <input
                type="text"
                value={subtaskText}
                onChange={(e) => setSubtaskText(e.target.value)}
                placeholder="e.g. Prepare local data"
                className="flex-1 bg-secondary/40 border border-border/40 rounded-xl px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent font-medium"
              />
              <Button type="button" onClick={handleAddFormSubtask} size="sm" className="h-8 rounded-xl px-3 text-xs">
                Add
              </Button>
            </div>
            
            {subtasksInput.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-1">
                {subtasksInput.map((st, idx) => (
                  <Badge
                    key={idx}
                    variant="secondary"
                    className="flex items-center gap-1 text-[10px] pl-2.5 pr-1 py-0.5 rounded-lg border-border/40 font-bold bg-secondary"
                  >
                    <span>{st}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFormSubtask(idx)}
                      className="p-0.5 rounded-full hover:bg-muted-foreground/20 text-muted-foreground hover:text-foreground shrink-0"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <Button type="submit" className="w-full mt-4 font-bold shadow-md">
            Create Task
          </Button>
        </form>
      </Dialog>

      {/* --- EDIT TASK DIALOG MODAL --- */}
      <Dialog isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Task">
        <form onSubmit={handleEditSubmit} className="flex flex-col gap-4 text-left font-sans">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="edit-title" className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">Title *</label>
            <input
              id="edit-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-secondary/40 border border-border/40 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-foreground font-semibold"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="edit-description" className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">Description</label>
            <textarea
              id="edit-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="bg-secondary/40 border border-border/40 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-foreground font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="edit-category" className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">Category</label>
              <select
                id="edit-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
                className="bg-secondary/40 border border-border/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-foreground font-bold"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="edit-priority" className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">Priority</label>
              <select
                id="edit-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="bg-secondary/40 border border-border/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-foreground font-bold"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="edit-due" className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">Due Date</label>
              <input
                id="edit-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="bg-secondary/40 border border-border/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-foreground font-bold"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="edit-minutes" className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">Est. Minutes</label>
              <input
                id="edit-minutes"
                type="number"
                min="0"
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(parseInt(e.target.value) || 0)}
                className="bg-secondary/40 border border-border/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-foreground font-bold"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="edit-recurring" className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">Recurring Status</label>
            <select
              id="edit-recurring"
              value={recurring}
              onChange={(e) => setRecurring(e.target.value as TaskRecurring)}
              className="bg-secondary/40 border border-border/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-foreground font-bold"
            >
              {RECURRING_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'None' ? 'One-time Task' : `${opt} Routine`}
                </option>
              ))}
            </select>
          </div>

          <Button type="submit" className="w-full mt-4 font-bold shadow-md">
            Save Changes
          </Button>
        </form>
      </Dialog>

    </div>
  );
}

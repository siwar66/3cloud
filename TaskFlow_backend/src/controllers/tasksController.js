const pool = require('../config/database');

function formatTask(row) {
  return {
    id:          row.id,
    title:       row.title,
    description: row.description  || undefined,
    status:      row.status,
    priority:    row.priority,
    dueDate:     row.due_date ? row.due_date.toISOString() : undefined,
    tags:        row.tags        || [],
    subtasks:    row.subtasks    || [],
    recurring:   row.recurring   || undefined,
    createdAt:   row.created_at.toISOString(),
    updatedAt:   row.updated_at.toISOString(),
  };
}

const PRIORITY_ORDER = `CASE t.priority WHEN 'urgent' THEN 4 WHEN 'high' THEN 3 WHEN 'medium' THEN 2 WHEN 'low' THEN 1 ELSE 0 END`;

const SORT_FIELD_MAP = {
  title:     't.title',
  createdAt: 't.created_at',
  updatedAt: 't.updated_at',
  dueDate:   't.due_date',
  priority:  PRIORITY_ORDER,
};

async function fetchTaskWithSubtasks(taskId, userId) {
  const result = await pool.query(
    `SELECT t.*,
       COALESCE(
         json_agg(
           json_build_object('id', s.id, 'title', s.title, 'done', s.done)
           ORDER BY s.created_at
         ) FILTER (WHERE s.id IS NOT NULL),
         '[]'::json
       ) AS subtasks
     FROM tasks t
     LEFT JOIN subtasks s ON s.task_id = t.id
     WHERE t.id = $1 AND t.user_id = $2
     GROUP BY t.id`,
    [taskId, userId]
  );
  return result.rows[0] || null;
}

async function getTasks(req, res, next) {
  try {
    const userId = req.user.id;
    const {
      page         = 1,
      limit        = 100,
      sortBy       = 'createdAt',
      sortOrder    = 'desc',
      status,
      priority,
      tags,
      search,
      dueDateFilter,
    } = req.query;

    const conditions = ['t.user_id = $1'];
    const params     = [userId];
    let   idx        = 2;

    if (status) {
      const arr = Array.isArray(status) ? status : status.split(',').map(s => s.trim());
      conditions.push(`t.status = ANY($${idx++})`);
      params.push(arr);
    }

    if (priority) {
      const arr = Array.isArray(priority) ? priority : priority.split(',').map(s => s.trim());
      conditions.push(`t.priority = ANY($${idx++})`);
      params.push(arr);
    }

    if (tags) {
      const arr = Array.isArray(tags) ? tags : tags.split(',').map(s => s.trim());
      conditions.push(`t.tags && $${idx++}::text[]`);
      params.push(arr);
    }

    if (search) {
      conditions.push(`(t.title ILIKE $${idx} OR t.description ILIKE $${idx})`);
      params.push(`%${search}%`);
      idx++;
    }

    if (dueDateFilter && dueDateFilter !== 'none') {
      if (dueDateFilter === 'overdue') {
        conditions.push(`t.due_date < NOW() AND t.status NOT IN ('done', 'archived')`);
      } else if (dueDateFilter === 'today') {
        conditions.push(`t.due_date::date = CURRENT_DATE`);
      } else if (dueDateFilter === 'week') {
        conditions.push(`t.due_date BETWEEN NOW() AND NOW() + INTERVAL '7 days'`);
      } else if (dueDateFilter === 'month') {
        conditions.push(`t.due_date BETWEEN NOW() AND NOW() + INTERVAL '30 days'`);
      }
    }

    const where     = conditions.join(' AND ');
    const sortField = SORT_FIELD_MAP[sortBy] || 't.created_at';
    const order     = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    const pageNum   = Math.max(1, parseInt(page));
    const limitNum  = Math.min(500, Math.max(1, parseInt(limit)));
    const offset    = (pageNum - 1) * limitNum;

    const countRes = await pool.query(
      `SELECT COUNT(*) FROM tasks t WHERE ${where}`,
      params
    );
    const total = parseInt(countRes.rows[0].count);

    const taskRes = await pool.query(
      `SELECT t.*,
         COALESCE(
           json_agg(
             json_build_object('id', s.id, 'title', s.title, 'done', s.done)
             ORDER BY s.created_at
           ) FILTER (WHERE s.id IS NOT NULL),
           '[]'::json
         ) AS subtasks
       FROM tasks t
       LEFT JOIN subtasks s ON s.task_id = t.id
       WHERE ${where}
       GROUP BY t.id
       ORDER BY ${sortField} ${order}
       LIMIT $${idx} OFFSET $${idx + 1}`,
      [...params, limitNum, offset]
    );

    res.json({
      success: true,
      data:    taskRes.rows.map(formatTask),
      pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    next(err);
  }
}

async function getStats(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT
         COUNT(*)                                                             AS total,
         COUNT(*) FILTER (WHERE status = 'todo')                             AS todo,
         COUNT(*) FILTER (WHERE status = 'in_progress')                      AS in_progress,
         COUNT(*) FILTER (WHERE status = 'done')                             AS done,
         COUNT(*) FILTER (WHERE status = 'archived')                         AS archived,
         COUNT(*) FILTER (WHERE priority = 'low')                            AS low,
         COUNT(*) FILTER (WHERE priority = 'medium')                         AS medium,
         COUNT(*) FILTER (WHERE priority = 'high')                           AS high,
         COUNT(*) FILTER (WHERE priority = 'urgent')                         AS urgent,
         COUNT(*) FILTER (WHERE due_date < NOW()
                            AND status NOT IN ('done','archived'))            AS overdue
       FROM tasks
       WHERE user_id = $1`,
      [req.user.id]
    );
    const row = result.rows[0];
    res.json({
      success: true,
      data: {
        total:       parseInt(row.total),
        todo:        parseInt(row.todo),
        in_progress: parseInt(row.in_progress),
        done:        parseInt(row.done),
        archived:    parseInt(row.archived),
        low:         parseInt(row.low),
        medium:      parseInt(row.medium),
        high:        parseInt(row.high),
        urgent:      parseInt(row.urgent),
        overdue:     parseInt(row.overdue),
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getTask(req, res, next) {
  try {
    const task = await fetchTaskWithSubtasks(req.params.taskId, req.user.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, data: formatTask(task) });
  } catch (err) {
    next(err);
  }
}

async function createTask(req, res, next) {
  try {
    const { title, description, status, priority, dueDate, tags, recurring } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'title is required' });
    }

    const result = await pool.query(
      `INSERT INTO tasks (user_id, title, description, status, priority, due_date, tags, recurring)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        req.user.id,
        title.trim(),
        description || null,
        status    || 'todo',
        priority  || 'medium',
        dueDate   || null,
        tags      || [],
        recurring ? JSON.stringify(recurring) : null,
      ]
    );
    const task = { ...result.rows[0], subtasks: [] };
    res.status(201).json({ success: true, data: formatTask(task) });
  } catch (err) {
    next(err);
  }
}

async function updateTask(req, res, next) {
  try {
    const { title, description, status, priority, dueDate, tags, recurring } = req.body;
    const allowed = { title, description, status, priority, dueDate, tags, recurring };

    const updates = [];
    const params  = [];
    let   idx     = 1;

    const colMap = {
      title:       'title',
      description: 'description',
      status:      'status',
      priority:    'priority',
      dueDate:     'due_date',
      tags:        'tags',
      recurring:   'recurring',
    };

    for (const [key, col] of Object.entries(colMap)) {
      if (key in req.body) {
        updates.push(`${col} = $${idx++}`);
        const val = req.body[key];
        params.push(key === 'recurring' && val ? JSON.stringify(val) : val);
      }
    }

    if (!updates.length) {
      return res.status(400).json({ success: false, message: 'Nothing to update' });
    }

    params.push(req.params.taskId, req.user.id);
    const result = await pool.query(
      `UPDATE tasks SET ${updates.join(', ')} WHERE id = $${idx++} AND user_id = $${idx} RETURNING *`,
      params
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }
    const task = await fetchTaskWithSubtasks(req.params.taskId, req.user.id);
    res.json({ success: true, data: formatTask(task) });
  } catch (err) {
    next(err);
  }
}

async function deleteTask(req, res, next) {
  try {
    const result = await pool.query(
      'DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.taskId, req.user.id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }
    res.json({ success: true, message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
}

async function bulkUpdate(req, res, next) {
  try {
    const { taskIds, updates } = req.body;
    if (!Array.isArray(taskIds) || !taskIds.length) {
      return res.status(400).json({ success: false, message: 'taskIds array is required' });
    }

    const colMap = { status: 'status', priority: 'priority', dueDate: 'due_date', tags: 'tags' };
    const sets   = [];
    const params = [];
    let   idx    = 1;

    for (const [key, col] of Object.entries(colMap)) {
      if (key in (updates || {})) {
        sets.push(`${col} = $${idx++}`);
        params.push(updates[key]);
      }
    }
    if (!sets.length) {
      return res.status(400).json({ success: false, message: 'No valid fields to update' });
    }

    params.push(taskIds, req.user.id);
    const result = await pool.query(
      `UPDATE tasks SET ${sets.join(', ')} WHERE id = ANY($${idx++}) AND user_id = $${idx}`,
      params
    );
    res.json({ success: true, data: { updated: result.rowCount } });
  } catch (err) {
    next(err);
  }
}

async function bulkDelete(req, res, next) {
  try {
    const { taskIds } = req.body;
    if (!Array.isArray(taskIds) || !taskIds.length) {
      return res.status(400).json({ success: false, message: 'taskIds array is required' });
    }
    const result = await pool.query(
      'DELETE FROM tasks WHERE id = ANY($1) AND user_id = $2',
      [taskIds, req.user.id]
    );
    res.json({ success: true, data: { deleted: result.rowCount } });
  } catch (err) {
    next(err);
  }
}

async function duplicateTask(req, res, next) {
  try {
    const original = await fetchTaskWithSubtasks(req.params.taskId, req.user.id);
    if (!original) return res.status(404).json({ success: false, message: 'Task not found' });

    const newTask = await pool.query(
      `INSERT INTO tasks (user_id, title, description, status, priority, due_date, tags, recurring)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [
        req.user.id,
        `${original.title} (copy)`,
        original.description,
        original.status,
        original.priority,
        original.due_date,
        original.tags,
        original.recurring,
      ]
    );
    const newId = newTask.rows[0].id;

    if (original.subtasks && original.subtasks.length) {
      for (const sub of original.subtasks) {
        await pool.query(
          'INSERT INTO subtasks (task_id, title, done) VALUES ($1, $2, $3)',
          [newId, sub.title, false]
        );
      }
    }

    const task = await fetchTaskWithSubtasks(newId, req.user.id);
    res.status(201).json({ success: true, data: formatTask(task) });
  } catch (err) {
    next(err);
  }
}

async function addSubtask(req, res, next) {
  try {
    const { title } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'title is required' });
    }
    const owns = await pool.query('SELECT id FROM tasks WHERE id = $1 AND user_id = $2', [req.params.taskId, req.user.id]);
    if (!owns.rows.length) return res.status(404).json({ success: false, message: 'Task not found' });

    await pool.query('INSERT INTO subtasks (task_id, title) VALUES ($1, $2)', [req.params.taskId, title.trim()]);
    const task = await fetchTaskWithSubtasks(req.params.taskId, req.user.id);
    res.status(201).json({ success: true, data: formatTask(task) });
  } catch (err) {
    next(err);
  }
}

async function updateSubtask(req, res, next) {
  try {
    const { title, done } = req.body;
    const updates = [];
    const params  = [];
    let   idx     = 1;

    if (title !== undefined) { updates.push(`title = $${idx++}`); params.push(title.trim()); }
    if (done  !== undefined) { updates.push(`done  = $${idx++}`); params.push(Boolean(done)); }

    if (!updates.length) return res.status(400).json({ success: false, message: 'Nothing to update' });

    params.push(req.params.subtaskId, req.params.taskId);
    const result = await pool.query(
      `UPDATE subtasks SET ${updates.join(', ')}
       WHERE id = $${idx++} AND task_id = $${idx}
       RETURNING id`,
      params
    );
    if (!result.rows.length) return res.status(404).json({ success: false, message: 'Subtask not found' });

    const task = await fetchTaskWithSubtasks(req.params.taskId, req.user.id);
    res.json({ success: true, data: formatTask(task) });
  } catch (err) {
    next(err);
  }
}

async function deleteSubtask(req, res, next) {
  try {
    await pool.query(
      'DELETE FROM subtasks WHERE id = $1 AND task_id = $2',
      [req.params.subtaskId, req.params.taskId]
    );
    const task = await fetchTaskWithSubtasks(req.params.taskId, req.user.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, data: formatTask(task) });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getTasks, getStats, getTask,
  createTask, updateTask, deleteTask,
  bulkUpdate, bulkDelete,
  duplicateTask,
  addSubtask, updateSubtask, deleteSubtask,
};

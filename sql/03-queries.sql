-- Pending tasks, in creation order.
SELECT TaskID, Title, Description, Status, Priority, CreatedAt
FROM Tasks
WHERE Status = 'pending'
ORDER BY CreatedAt ASC, TaskID ASC;

-- Number of tasks for each status present in the table.
SELECT Status, COUNT(*) AS TaskCount
FROM Tasks
GROUP BY Status
ORDER BY Status ASC;

-- UUID provides a deterministic tie-breaker when timestamps match.
SELECT TaskID, Title, Description, Status, Priority, CreatedAt
FROM Tasks
ORDER BY CreatedAt DESC, TaskID DESC
LIMIT 3;

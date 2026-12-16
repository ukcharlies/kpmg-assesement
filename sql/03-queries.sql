-- Pending tasks, in creation order.
SELECT TaskID, Title, Description, Status, Priority, CreatedAt
FROM Tasks
WHERE Status = 'pending'
ORDER BY CreatedAt ASC, TaskID ASC;

-- Task counts by status.
SELECT Status, COUNT(*) AS TaskCount
FROM Tasks
GROUP BY Status
ORDER BY Status ASC;

-- UUID provides a deterministic tie-breaker when timestamps match.
SELECT TaskID, Title, Description, Status, Priority, CreatedAt
FROM Tasks
ORDER BY CreatedAt DESC, TaskID DESC
LIMIT 3;

-- Fixed IDs make repeated seed runs safe without replacing existing tasks.
INSERT INTO Tasks (TaskID, Title, Description, Status, Priority)
VALUES
    ('00000000-0000-4000-8000-000000000001', 'Fix login bug', 'Correct the login validation.', 'completed', 'high'),
    ('00000000-0000-4000-8000-000000000002', 'Build dashboard', 'Display task totals and recent tasks.', 'pending', 'medium'),
    ('00000000-0000-4000-8000-000000000003', 'Update API', 'Update the task API endpoints.', 'completed', 'high'),
    ('00000000-0000-4000-8000-000000000004', 'Write tests', 'Cover task utilities and API validation.', 'pending', 'low'),
    ('00000000-0000-4000-8000-000000000005', 'Review README', NULL, 'pending', 'medium')
ON CONFLICT (TaskID) DO NOTHING;

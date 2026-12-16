-- PostgreSQL. UUID primary keys match the API's generated task IDs.
CREATE TABLE Tasks (
    TaskID UUID PRIMARY KEY,
    Title VARCHAR(200) NOT NULL CHECK (length(trim(Title)) > 0),
    Description VARCHAR(500) NULL,
    Status VARCHAR(20) NOT NULL CHECK (Status IN ('pending', 'completed')),
    Priority VARCHAR(20) NOT NULL CHECK (Priority IN ('low', 'medium', 'high')),
    CreatedAt TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);


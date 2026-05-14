#!/bin/bash
set -e

DB_FILE="./test.db"

sqlite3 "$DB_FILE" <<EOF
    DROP TABLE IF EXISTS frameworks;
    CREATE TABLE frameworks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        isPoop INTEGER
    );

    INSERT INTO frameworks(name, description, isPoop)
    VALUES
        ('AngolaJS', 'legacy code', 1),
        ('Cockout.js', 'MVVM', 0),
        ('Eww.js', 'ewwwwwwwwwwww', 0),
        ('R***t', 'Vi***al D*M', 1),
        ('SolidPoopJS', 'signals', 0),
        ('Swolte', 'Rich Harris... what a mensch', 0);
EOF

echo "Database at $DB_FILE initialised"
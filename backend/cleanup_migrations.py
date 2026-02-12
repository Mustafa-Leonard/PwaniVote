import os
import shutil

base_path = r'c:\Users\leon\PwaniVote\backend'
apps = ['accounts', 'audit_logs', 'ballots', 'candidates', 'elections', 'notifications', 'results', 'voters', 'geography']

for app in apps:
    migrations_path = os.path.join(base_path, app, 'migrations')
    if os.path.exists(migrations_path):
        for file in os.listdir(migrations_path):
            if file.startswith('0') and file.endswith('.py'):
                file_path = os.path.join(migrations_path, file)
                try:
                    os.remove(file_path)
                    print(f"Deleted {file_path}")
                except Exception as e:
                    print(f"Failed to delete {file_path}: {e}")
    
    # Also clean __pycache__
    pycache_path = os.path.join(migrations_path, '__pycache__')
    if os.path.exists(pycache_path):
        try:
            shutil.rmtree(pycache_path)
            print(f"Deleted {pycache_path}")
        except Exception as e:
            print(f"Failed to delete {pycache_path}: {e}")

# Delete db.sqlite3 if exists
db_path = os.path.join(base_path, 'db.sqlite3')
if os.path.exists(db_path):
    try:
        os.remove(db_path)
        print(f"Deleted {db_path}")
    except Exception as e:
        print(f"Failed to delete {db_path}: {e}")

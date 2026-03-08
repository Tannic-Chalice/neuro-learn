
import re
from typing import Dict, List, Any

class CodeAnalyzer:
    """Analyzes code for OS-related issues"""
    
    def __init__(self, language: str):
        self.language = language.lower()
    
    def analyze(self, code: str) -> Dict[str, Any]:
        """Main analysis entry point"""
        if self.language == 'c' or self.language == 'cpp':
            return self._analyze_c(code)
        elif self.language == 'python':
            return self._analyze_python(code)
        elif self.language == 'java':
            return self._analyze_java(code)
        
        return {'races': [], 'deadlocks': [], 'missing_sync': []}
    
    def _analyze_c(self, code: str) -> Dict[str, Any]:
        """Analyze C/C++ code"""
        issues = {
            'races': [],
            'deadlocks': [],
            'missing_sync': []
        }
        
        # Check for pthread_create without pthread_join
        has_create = 'pthread_create' in code
        has_join = 'pthread_join' in code
        if has_create and not has_join:
            issues['missing_sync'].append({
                'type': 'missing_join',
                'message': 'pthread_create without pthread_join',
                'severity': 'high'
            })
        
        # Check for race conditions on shared variables
        shared_vars = self._find_shared_variables_c(code)
        for var in shared_vars:
            if self._has_unprotected_access_c(code, var):
                issues['races'].append({
                    'variable': var,
                    'type': 'unprotected_access',
                    'message': f'Variable "{var}" accessed without synchronization',
                    'severity': 'high'
                })
        
        # Check for potential deadlocks
        if self._has_lock_ordering_issue_c(code):
            issues['deadlocks'].append({
                'type': 'lock_ordering',
                'message': 'Potential circular wait condition detected',
                'severity': 'high'
            })
        
        # Check mutex usage
        has_mutex = 'pthread_mutex_t' in code
        has_lock = 'pthread_mutex_lock' in code
        has_unlock = 'pthread_mutex_unlock' in code
        
        if has_mutex and not has_lock:
            issues['missing_sync'].append({
                'type': 'mutex_not_used',
                'message': 'Mutex declared but never locked',
                'severity': 'medium'
            })
        
        if has_lock and has_unlock:
            lock_count = len(re.findall(r'pthread_mutex_lock', code))
            unlock_count = len(re.findall(r'pthread_mutex_unlock', code))
            if lock_count != unlock_count:
                issues['missing_sync'].append({
                    'type': 'unbalanced_locks',
                    'message': f'Unbalanced lock/unlock calls: {lock_count} locks, {unlock_count} unlocks',
                    'severity': 'high'
                })
        
        # Check for semaphores
        has_sem_wait = 'sem_wait' in code
        has_sem_post = 'sem_post' in code
        if has_sem_wait and not has_sem_post:
            issues['missing_sync'].append({
                'type': 'missing_sem_post',
                'message': 'sem_wait without corresponding sem_post',
                'severity': 'high'
            })
        
        return issues
    
    def _find_shared_variables_c(self, code: str) -> List[str]:
        """Find potential shared variables in C code"""
        # Find global variables
        pattern = r'^\s*(?:int|float|double|char|long)\s+(\w+)\s*[=;]'
        matches = re.findall(pattern, code, re.MULTILINE)
        
        # Filter out function names
        filtered = [var for var in matches if not re.search(rf'\b{var}\s*\(', code)]
        return filtered
    
    def _has_unprotected_access_c(self, code: str, var: str) -> bool:
        """Check if variable is accessed without locks"""
        # Look for modifications
        modification_pattern = rf'\b{var}\s*(\+\+|--|=|\+=|-=)'
        if not re.search(modification_pattern, code):
            return False
        
        # Check if there's any synchronization
        has_sync = (
            'pthread_mutex_lock' in code or
            'sem_wait' in code or
            'pthread_rwlock' in code
        )
        
        return not has_sync
    
    def _has_lock_ordering_issue_c(self, code: str) -> bool:
        """Detect potential lock ordering issues"""
        # Find all lock acquisitions
        lock_pattern = r'pthread_mutex_lock\s*\(\s*&\s*(\w+)'
        locks = re.findall(lock_pattern, code)
        
        # If multiple different locks, potential deadlock
        unique_locks = set(locks)
        if len(unique_locks) >= 2:
            # Check if all threads acquire in same order (potential circular wait)
            return True
        
        return False
    
    def _analyze_python(self, code: str) -> Dict[str, Any]:
        """Analyze Python code"""
        issues = {
            'races': [],
            'deadlocks': [],
            'missing_sync': []
        }
        
        # Check threading without join
        has_thread = 'threading.Thread' in code or 'Thread(' in code
        has_join = '.join()' in code
        if has_thread and not has_join:
            issues['missing_sync'].append({
                'type': 'missing_join',
                'message': 'Thread created without join',
                'severity': 'medium'
            })
        
        # Check for shared data structure access
        has_list_ops = '.append(' in code or '.pop(' in code or '.insert(' in code
        has_lock = 'lock.acquire()' in code or 'with lock:' in code
        
        if has_list_ops and has_thread and not has_lock:
            issues['races'].append({
                'type': 'list_access',
                'message': 'Shared list accessed without lock in multi-threaded code',
                'severity': 'high'
            })
        
        # Check for lock usage
        has_lock_create = 'threading.Lock()' in code or 'Lock()' in code
        if has_lock_create and not has_lock:
            issues['missing_sync'].append({
                'type': 'lock_not_used',
                'message': 'Lock created but never acquired',
                'severity': 'medium'
            })
        
        # Check for Queue usage (recommended for producer-consumer)
        has_queue = 'queue.Queue' in code or 'Queue()' in code
        if has_thread and not has_queue and has_list_ops:
            issues['missing_sync'].append({
                'type': 'no_queue',
                'message': 'Consider using queue.Queue for thread-safe operations',
                'severity': 'low'
            })
        
        return issues
    
    def _analyze_java(self, code: str) -> Dict[str, Any]:
        """Analyze Java code"""
        issues = {
            'races': [],
            'deadlocks': [],
            'missing_sync': []
        }
        
        # Check threading without join
        has_thread = 'new Thread' in code or 'Thread(' in code
        has_join = '.join()' in code
        if has_thread and not has_join:
            issues['missing_sync'].append({
                'type': 'missing_join',
                'message': 'Thread started without join',
                'severity': 'medium'
            })
        
        # Check for unsynchronized collection access
        has_collection_ops = (
            'buffer.add' in code or 
            'buffer.remove' in code or 
            'buffer.poll' in code or
            'list.add' in code
        )
        has_sync = 'synchronized' in code
        
        if has_collection_ops and has_thread and not has_sync:
            issues['races'].append({
                'type': 'collection_access',
                'message': 'Shared collection accessed without synchronization',
                'severity': 'high'
            })
        
        # Check for Lock usage
        has_lock = 'ReentrantLock' in code or 'Lock' in code
        has_lock_call = '.lock()' in code
        if has_lock and not has_lock_call:
            issues['missing_sync'].append({
                'type': 'lock_not_used',
                'message': 'Lock instantiated but not used',
                'severity': 'medium'
            })
        
        # Check for concurrent collections
        has_concurrent = (
            'ConcurrentHashMap' in code or
            'CopyOnWriteArrayList' in code or
            'BlockingQueue' in code
        )
        if has_thread and has_collection_ops and not has_concurrent and not has_sync:
            issues['missing_sync'].append({
                'type': 'no_concurrent_collection',
                'message': 'Consider using concurrent collections for thread safety',
                'severity': 'low'
            })
        
        return issues

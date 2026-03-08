
from typing import List, Dict, Any

class HintGenerator:
    """Generates progressive hints from code analysis"""
    
    def generate_hints(self, analysis: Dict[str, Any]) -> List[Dict[str, str]]:
        """Generate progressive hints from analysis results"""
        hints = []
        
        # Process race conditions (highest priority)
        for race in analysis.get('races', []):
            hints.extend(self._generate_race_hints(race))
        
        # Process deadlocks
        for deadlock in analysis.get('deadlocks', []):
            hints.extend(self._generate_deadlock_hints(deadlock))
        
        # Process missing synchronization
        for sync in analysis.get('missing_sync', []):
            hints.extend(self._generate_sync_hints(sync))
        
        return hints
    
    def _generate_race_hints(self, race: Dict[str, Any]) -> List[Dict[str, str]]:
        """Generate hints for race conditions"""
        hints = []
        
        if race['type'] == 'unprotected_access':
            hints.append({
                'level': 1,
                'type': 'race',
                'message': f"Race condition detected: Variable '{race.get('variable', 'shared data')}' is accessed by multiple threads without synchronization."
            })
            hints.append({
                'level': 2,
                'type': 'race',
                'message': f"Use a mutex or lock to protect access to '{race.get('variable', 'shared data')}'. Wrap all read and write operations in a critical section."
            })
            hints.append({
                'level': 3,
                'type': 'race',
                'message': "Example: pthread_mutex_lock(&mutex); /* access variable */ pthread_mutex_unlock(&mutex);"
            })
        
        elif race['type'] == 'list_access':
            hints.append({
                'level': 1,
                'type': 'race',
                'message': "Shared list is being modified without proper synchronization."
            })
            hints.append({
                'level': 2,
                'type': 'race',
                'message': "Use 'with lock:' context manager or lock.acquire()/release() around list operations."
            })
        
        elif race['type'] == 'collection_access':
            hints.append({
                'level': 1,
                'type': 'race',
                'message': "Shared collection accessed without synchronization in multi-threaded code."
            })
            hints.append({
                'level': 2,
                'type': 'race',
                'message': "Use 'synchronized' keyword or java.util.concurrent collections like ConcurrentHashMap."
            })
        
        return hints
    
    def _generate_deadlock_hints(self, deadlock: Dict[str, Any]) -> List[Dict[str, str]]:
        """Generate hints for deadlock issues"""
        hints = []
        
        if deadlock['type'] == 'lock_ordering':
            hints.append({
                'level': 1,
                'type': 'deadlock',
                'message': "Potential deadlock: Multiple locks may be acquired in different orders by different threads."
            })
            hints.append({
                'level': 2,
                'type': 'deadlock',
                'message': "Fix: Always acquire locks in the same global order across all threads, or use trylock with timeout."
            })
            hints.append({
                'level': 3,
                'type': 'deadlock',
                'message': "For Dining Philosophers: Make one philosopher acquire forks in reverse order, or use a waiter (semaphore limiting concurrent diners)."
            })
        
        return hints
    
    def _generate_sync_hints(self, sync: Dict[str, Any]) -> List[Dict[str, str]]:
        """Generate hints for synchronization issues"""
        hints = []
        
        if sync['type'] == 'missing_join':
            hints.append({
                'level': 1,
                'type': 'conceptual',
                'message': "Threads are created but not joined. The main thread may exit before worker threads complete."
            })
            hints.append({
                'level': 2,
                'type': 'api',
                'message': "Add pthread_join() (C) or thread.join() (Python/Java) to wait for thread completion."
            })
        
        elif sync['type'] == 'mutex_not_used':
            hints.append({
                'level': 1,
                'type': 'api',
                'message': "A mutex is declared but never locked. Critical sections are not protected."
            })
            hints.append({
                'level': 2,
                'type': 'api',
                'message': "Wrap shared variable access with pthread_mutex_lock() and pthread_mutex_unlock()."
            })
        
        elif sync['type'] == 'lock_not_used':
            hints.append({
                'level': 1,
                'type': 'api',
                'message': "A lock object exists but is never acquired."
            })
            hints.append({
                'level': 2,
                'type': 'api',
                'message': "Acquire the lock before accessing shared data: lock.acquire() / lock.release() or 'with lock:'."
            })
        
        elif sync['type'] == 'unbalanced_locks':
            hints.append({
                'level': 1,
                'type': 'api',
                'message': sync['message']
            })
            hints.append({
                'level': 2,
                'type': 'api',
                'message': "Every pthread_mutex_lock() must have a corresponding pthread_mutex_unlock(). Check all code paths including error cases."
            })
        
        elif sync['type'] == 'missing_sem_post':
            hints.append({
                'level': 1,
                'type': 'api',
                'message': "sem_wait() is called but sem_post() is missing."
            })
            hints.append({
                'level': 2,
                'type': 'api',
                'message': "After consuming a resource, call sem_post() to signal availability to other threads."
            })
        
        return hints

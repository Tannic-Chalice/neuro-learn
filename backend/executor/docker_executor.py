
import docker
import time
import tempfile
import os
from typing import Dict, Any

class DockerExecutor:
    """Executes code in isolated Docker containers"""
    
    def __init__(self, language: str, timeout: int = 10):
        self.language = language.lower()
        self.timeout = timeout
        
        try:
            self.client = docker.from_env()
        except Exception as e:
            print(f"Docker client initialization failed: {e}")
            self.client = None
        
        self.image_map = {
            'c': 'os-playground-c:latest',
            'cpp': 'os-playground-c:latest',
            'python': 'os-playground-python:latest',
            'java': 'os-playground-java:latest'
        }
    
    def execute(self, code: str) -> Dict[str, Any]:
        """Execute code in Docker container"""
        if not self.client:
            return self._mock_execution(code)
        
        image = self.image_map.get(self.language)
        if not image:
            return {
                'stdout': '',
                'stderr': f'Unsupported language: {self.language}',
                'exit_code': 1,
                'execution_time': 0.0,
                'memory_used': 0,
                'trace_log': []
            }
        
        start_time = time.time()
        
        try:
            # Since we're in a container talking to the host Docker daemon,
            # we need to pass the code directly via stdin/environment
            
            # For C/C++, create a script that writes code to file and compiles
            if self.language in ['c', 'cpp']:
                # Escape the code for shell - use base64 to avoid escaping issues
                import base64
                encoded_code = base64.b64encode(code.encode()).decode()
                compile_cmd = 'gcc' if self.language == 'c' else 'g++'
                # Separate compilation errors from execution output
                script = f"""
                echo '{encoded_code}' | base64 -d > /tmp/code{self._get_extension()}
                if {compile_cmd} -pthread /tmp/code{self._get_extension()} -o /tmp/a.out 2>/tmp/compile_err.txt; then
                    /tmp/a.out 2>&1
                else
                    echo "COMPILATION_ERROR"
                    cat /tmp/compile_err.txt
                    exit 1
                fi
                """
                command = ['sh', '-c', script]
            elif self.language == 'python':
                import base64
                encoded_code = base64.b64encode(code.encode()).decode()
                script = f"echo '{encoded_code}' | base64 -d > /tmp/code.py && python /tmp/code.py 2>&1"
                command = ['sh', '-c', script]
            elif self.language == 'java':
                # Extract class name
                import re
                class_match = re.search(r'public\s+class\s+(\w+)', code)
                classname = class_match.group(1) if class_match else 'Main'
                import base64
                encoded_code = base64.b64encode(code.encode()).decode()
                script = f"""
                echo '{encoded_code}' | base64 -d > /tmp/{classname}.java
                if javac /tmp/{classname}.java 2>/tmp/compile_err.txt; then
                    java -cp /tmp {classname} 2>&1
                else
                    echo "COMPILATION_ERROR"
                    cat /tmp/compile_err.txt
                    exit 1
                fi
                """
                command = ['sh', '-c', script]
            else:
                return {
                    'stdout': '',
                    'stderr': f'Unsupported language: {self.language}',
                    'exit_code': 1,
                    'execution_time': 0.0,
                    'memory_used': 0,
                    'trace_log': []
                }
            
            # Run container with code passed via command
            container = self.client.containers.run(
                image,
                command=command,
                detach=True,
                mem_limit='512m',
                network_disabled=True,
                remove=False,
                stdout=True,
                stderr=True
            )
            
            # Wait for execution
            result = container.wait(timeout=self.timeout)
            stdout = container.logs(stdout=True, stderr=False).decode('utf-8', errors='replace')
            stderr = container.logs(stdout=False, stderr=True).decode('utf-8', errors='replace')
            
            # Cleanup
            container.remove()
            
            execution_time = time.time() - start_time
            
            return {
                'stdout': stdout,
                'stderr': stderr,
                'exit_code': result['StatusCode'],
                'execution_time': execution_time,
                'memory_used': 0,
                'trace_log': self._extract_trace(stdout, code)
            }
            
        except docker.errors.ContainerError as e:
            return {
                'stdout': '',
                'stderr': f'Container error: {str(e)}',
                'exit_code': 1,
                'execution_time': time.time() - start_time,
                'memory_used': 0,
                'trace_log': []
            }
        except docker.errors.ImageNotFound:
            return {
                'stdout': '',
                'stderr': f'Docker image not found: {image}. Please build the executor images.',
                'exit_code': 1,
                'execution_time': time.time() - start_time,
                'memory_used': 0,
                'trace_log': []
            }
        except Exception as e:
            return {
                'stdout': '',
                'stderr': f'Execution error: {str(e)}',
                'exit_code': 1,
                'execution_time': time.time() - start_time,
                'memory_used': 0,
                'trace_log': []
            }
    
    def _get_extension(self) -> str:
        """Get file extension for language"""
        extensions = {
            'c': '.c',
            'cpp': '.cpp',
            'python': '.py',
            'java': '.java'
        }
        return extensions.get(self.language, '.txt')
    
    def _get_command(self, filename: str) -> str:
        """Generate execution command"""
        if self.language == 'c':
            return f"sh -c 'gcc -pthread {filename} -o /tmp/a.out && /tmp/a.out'"
        elif self.language == 'cpp':
            return f"sh -c 'g++ -pthread {filename} -o /tmp/a.out && /tmp/a.out'"
        elif self.language == 'python':
            return f"python {filename}"
        elif self.language == 'java':
            classname = 'Main' if 'class Main' in filename else 'ProducerConsumer'
            return f"sh -c 'javac {filename} && java {classname}'"
        return ""
    
    def _extract_trace(self, stdout: str, code: str = '') -> list:
        """Extract execution trace from output and code analysis"""
        traces = []
        timestamp = 0
        
        # Skip if this is a compilation error
        if 'COMPILATION_ERROR' in stdout:
            return [{
                'timestamp': 0,
                'event_type': 'error',
                'thread_id': 0,
                'message': 'Compilation failed - see output for details',
                'data': None
            }]
        
        # Analyze code structure first to build expected trace
        import re
        
        # Detect thread creation
        thread_creates = len(re.findall(r'pthread_create|Thread\(target=|new Thread', code))
        if thread_creates > 0:
            traces.append({
                'timestamp': timestamp,
                'event_type': 'thread_create',
                'thread_id': 0,
                'message': f'Main thread created {thread_creates} worker thread(s)',
                'data': {'thread_count': thread_creates}
            })
            timestamp += 1
        
        # Detect mutex/lock usage
        mutex_locks = len(re.findall(r'pthread_mutex_lock|\.acquire\(\)|synchronized|with lock', code))
        mutex_unlocks = len(re.findall(r'pthread_mutex_unlock|\.release\(\)', code))
        
        if mutex_locks > 0:
            traces.append({
                'timestamp': timestamp,
                'event_type': 'sync_detected',
                'thread_id': 0,
                'message': f'Synchronization: {mutex_locks} lock acquisition(s) detected',
                'data': {'locks': mutex_locks, 'unlocks': mutex_unlocks}
            })
            timestamp += 1
        
        # Detect condition variables
        cond_waits = len(re.findall(r'pthread_cond_wait|\.wait\(\)|Condition', code))
        cond_signals = len(re.findall(r'pthread_cond_signal|pthread_cond_broadcast|\.notify', code))
        
        if cond_waits > 0 or cond_signals > 0:
            traces.append({
                'timestamp': timestamp,
                'event_type': 'condition_var',
                'thread_id': 0,
                'message': f'Condition variables: {cond_waits} wait(s), {cond_signals} signal(s)',
                'data': {'waits': cond_waits, 'signals': cond_signals}
            })
            timestamp += 1
        
        # Extract program output as trace events
        lines = stdout.strip().split('\n')
        for line in lines:
            line = line.strip()
            if line and line != 'COMPILATION_ERROR':
                # Try to parse thread-related output
                event_type = 'output'
                thread_id = 0
                
                # Detect producer/consumer patterns
                if 'producer' in line.lower() or 'produced' in line.lower():
                    event_type = 'producer_action'
                elif 'consumer' in line.lower() or 'consumed' in line.lower():
                    event_type = 'consumer_action'
                elif 'philosopher' in line.lower():
                    event_type = 'philosopher_action'
                elif 'thinking' in line.lower():
                    event_type = 'thinking'
                elif 'eating' in line.lower():
                    event_type = 'eating'
                elif 'waiting' in line.lower():
                    event_type = 'waiting'
                
                traces.append({
                    'timestamp': timestamp,
                    'event_type': event_type,
                    'thread_id': thread_id,
                    'message': line,
                    'data': None
                })
                timestamp += 1
        
        # Add thread join detection
        thread_joins = len(re.findall(r'pthread_join|\.join\(\)', code))
        if thread_joins > 0:
            traces.append({
                'timestamp': timestamp,
                'event_type': 'thread_join',
                'thread_id': 0,
                'message': f'Main thread waiting for {thread_joins} worker(s) to complete',
                'data': {'join_count': thread_joins}
            })
        
        return traces
    
    def _mock_execution(self, code: str) -> Dict[str, Any]:
        """Mock execution when Docker is not available"""
        return {
            'stdout': 'Mock execution (Docker not available)\nCode analysis completed.\nNo actual execution performed.',
            'stderr': '',
            'exit_code': 0,
            'execution_time': 0.1,
            'memory_used': 0,
            'trace_log': []
        }
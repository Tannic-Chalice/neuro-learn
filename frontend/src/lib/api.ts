import axios from 'axios';
import { ExecuteCodeResponse, Language, Template } from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds
});

export interface ExecuteCodeRequest {
  language: string;
  template: string;
  code: string;
  step_mode?: boolean;
}

export interface TemplateResponse {
  template: string;
  language: string;
  code: string;
}

export const api = {
  executeCode: async (data: ExecuteCodeRequest): Promise<ExecuteCodeResponse> => {
    try {
      const response = await apiClient.post('/execute/execute/', data);
      return response.data;
    } catch (error: any) {
      console.error('Execute code error:', error);
      throw new Error(error.response?.data?.error || error.message || 'Failed to execute code');
    }
  },

  getTemplate: async (language: Language, template: Template): Promise<TemplateResponse> => {
    const templates: Record<string, Record<string, TemplateResponse>> = {
      'c': {
        'producer-consumer': {
          code: `#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>

#define BUFFER_SIZE 10

int buffer[BUFFER_SIZE];
int count = 0;
pthread_mutex_t mutex;
pthread_cond_t notEmpty, notFull;

void* producer(void* arg) {
    for (int i = 0; i < 5; i++) {
        pthread_mutex_lock(&mutex);
        while (count == BUFFER_SIZE) {
            pthread_cond_wait(&notFull, &mutex);
        }
        buffer[count++] = i;
        printf("Produced: %d\\n", i);
        pthread_cond_signal(&notEmpty);
        pthread_mutex_unlock(&mutex);
        sleep(1);
    }
    return NULL;
}

void* consumer(void* arg) {
    for (int i = 0; i < 5; i++) {
        pthread_mutex_lock(&mutex);
        while (count == 0) {
            pthread_cond_wait(&notEmpty, &mutex);
        }
        int val = buffer[--count];
        printf("Consumed: %d\\n", val);
        pthread_cond_signal(&notFull);
        pthread_mutex_unlock(&mutex);
        sleep(2);
    }
    return NULL;
}

int main() {
    pthread_t prod, cons;
    
    pthread_mutex_init(&mutex, NULL);
    pthread_cond_init(&notEmpty, NULL);
    pthread_cond_init(&notFull, NULL);
    
    pthread_create(&prod, NULL, producer, NULL);
    pthread_create(&cons, NULL, consumer, NULL);
    
    pthread_join(prod, NULL);
    pthread_join(cons, NULL);
    
    pthread_mutex_destroy(&mutex);
    pthread_cond_destroy(&notEmpty);
    pthread_cond_destroy(&notFull);
    
    return 0;
}`,
          language: 'c',
          template: 'producer-consumer',
        },
        'dining-philosophers': {
          code: `#include <pthread.h>
#include <stdio.h>
#include <unistd.h>

#define N 5

pthread_mutex_t forks[N];

void* philosopher(void* arg) {
    int id = (int)(long)arg;
    int left = id;
    int right = (id + 1) % N;
    
    for (int i = 0; i < 3; i++) {
        // Think
        printf("Philosopher %d is thinking\\n", id);
        sleep(1);
        
        // Eat
        pthread_mutex_lock(&forks[left]);
        pthread_mutex_lock(&forks[right]);
        
        printf("Philosopher %d is eating\\n", id);
        sleep(1);
        
        pthread_mutex_unlock(&forks[right]);
        pthread_mutex_unlock(&forks[left]);
    }
    
    return NULL;
}

int main() {
    pthread_t philosophers[N];
    
    for (int i = 0; i < N; i++) {
        pthread_mutex_init(&forks[i], NULL);
    }
    
    for (int i = 0; i < N; i++) {
        pthread_create(&philosophers[i], NULL, philosopher, (void*)(long)i);
    }
    
    for (int i = 0; i < N; i++) {
        pthread_join(philosophers[i], NULL);
    }
    
    return 0;
}`,
          language: 'c',
          template: 'dining-philosophers',
        },
      },
      'python': {
        'producer-consumer': {
          code: `import threading
import time
from queue import Queue

queue = Queue(maxsize=10)

def producer():
    for i in range(5):
        queue.put(i)
        print(f"Produced: {i}")
        time.sleep(1)

def consumer():
    for i in range(5):
        item = queue.get()
        print(f"Consumed: {item}")
        time.sleep(2)

if __name__ == '__main__':
    prod_thread = threading.Thread(target=producer)
    cons_thread = threading.Thread(target=consumer)
    
    prod_thread.start()
    cons_thread.start()
    
    prod_thread.join()
    cons_thread.join()`,
          language: 'python',
          template: 'producer-consumer',
        },
        'dining-philosophers': {
          code: `import threading
import time

N = 5
forks = [threading.Lock() for _ in range(N)]

def philosopher(id):
    for _ in range(3):
        # Think
        print(f"Philosopher {id} is thinking")
        time.sleep(1)
        
        # Eat
        left = id
        right = (id + 1) % N
        
        forks[left].acquire()
        forks[right].acquire()
        
        print(f"Philosopher {id} is eating")
        time.sleep(1)
        
        forks[right].release()
        forks[left].release()

if __name__ == '__main__':
    threads = []
    for i in range(N):
        t = threading.Thread(target=philosopher, args=(i,))
        threads.append(t)
        t.start()
    
    for t in threads:
        t.join()`,
          language: 'python',
          template: 'dining-philosophers',
        },
      },
      'java': {
        'producer-consumer': {
          code: `public class ProducerConsumer {
    static class SharedBuffer {
        private int[] buffer = new int[10];
        private int count = 0;
        private Object lock = new Object();
        
        public void produce(int item) throws InterruptedException {
            synchronized(lock) {
                while (count == buffer.length) {
                    lock.wait();
                }
                buffer[count++] = item;
                System.out.println("Produced: " + item);
                lock.notifyAll();
            }
        }
        
        public int consume() throws InterruptedException {
            synchronized(lock) {
                while (count == 0) {
                    lock.wait();
                }
                int item = buffer[--count];
                System.out.println("Consumed: " + item);
                lock.notifyAll();
                return item;
            }
        }
    }
    
    public static void main(String[] args) throws InterruptedException {
        SharedBuffer buffer = new SharedBuffer();
        
        Thread producer = new Thread(() -> {
            try {
                for (int i = 0; i < 5; i++) {
                    buffer.produce(i);
                    Thread.sleep(1000);
                }
            } catch (InterruptedException e) {
                e.printStackTrace();
            }
        });
        
        Thread consumer = new Thread(() -> {
            try {
                for (int i = 0; i < 5; i++) {
                    buffer.consume();
                    Thread.sleep(2000);
                }
            } catch (InterruptedException e) {
                e.printStackTrace();
            }
        });
        
        producer.start();
        consumer.start();
        
        producer.join();
        consumer.join();
    }
}`,
          language: 'java',
          template: 'producer-consumer',
        },
        'dining-philosophers': {
          code: `public class DiningPhilosophers {
    static final int N = 5;
    static Object[] forks = new Object[N];
    
    static {
        for (int i = 0; i < N; i++) {
            forks[i] = new Object();
        }
    }
    
    static void philosopher(int id) throws InterruptedException {
        for (int i = 0; i < 3; i++) {
            // Think
            System.out.println("Philosopher " + id + " is thinking");
            Thread.sleep(1000);
            
            // Eat
            int left = id;
            int right = (id + 1) % N;
            
            synchronized(forks[left]) {
                synchronized(forks[right]) {
                    System.out.println("Philosopher " + id + " is eating");
                    Thread.sleep(1000);
                }
            }
        }
    }
    
    public static void main(String[] args) throws InterruptedException {
        Thread[] threads = new Thread[N];
        
        for (int i = 0; i < N; i++) {
            final int id = i;
            threads[i] = new Thread(() -> {
                try {
                    philosopher(id);
                } catch (InterruptedException e) {
                    e.printStackTrace();
                }
            });
            threads[i].start();
        }
        
        for (Thread t : threads) {
            t.join();
        }
    }
}`,
          language: 'java',
          template: 'dining-philosophers',
        },
      },
    };

    // Try to get from backend, fall back to local templates
    try {
      const response = await apiClient.get('/execute/templates/', {
        params: { language, template },
      });
      return response.data;
    } catch (error) {
      // Return local template as fallback
      const local = templates[language]?.[template];
      if (local) return local;
      
      console.warn(`Template not found: ${language}/${template}`);
      throw new Error('Failed to load template');
    }
  },

  getSubmission: async (id: number) => {
    try {
      const response = await apiClient.get(`/submissions/${id}/`);
      return response.data;
    } catch (error: any) {
      console.error('Get submission error:', error);
      throw new Error(error.response?.data?.error || error.message || 'Failed to get submission');
    }
  },

  getAnalysis: async (submissionId: number) => {
    try {
      const response = await apiClient.get(`/submissions/${submissionId}/analysis/`);
      return response.data;
    } catch (error: any) {
      console.error('Get analysis error:', error);
      throw new Error(error.response?.data?.error || error.message || 'Failed to get analysis');
    }
  },
};
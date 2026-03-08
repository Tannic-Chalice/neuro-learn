
from django.db import models
from django.contrib.auth.models import User

class CodeSubmission(models.Model):
    LANGUAGE_CHOICES = [
        ('c', 'C'),
        ('cpp', 'C++'),
        ('python', 'Python'),
        ('java', 'Java'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    language = models.CharField(max_length=10, choices=LANGUAGE_CHOICES)
    template = models.CharField(max_length=100)
    code = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
        
    def __str__(self):
        return f"{self.language} - {self.template} - {self.created_at}"

class ExecutionResult(models.Model):
    submission = models.OneToOneField(CodeSubmission, on_delete=models.CASCADE, related_name='execution')
    stdout = models.TextField(blank=True)
    stderr = models.TextField(blank=True)
    exit_code = models.IntegerField()
    execution_time = models.FloatField()
    memory_used = models.IntegerField(default=0)
    trace_log = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Execution {self.id} - Exit: {self.exit_code}"

class AnalysisResult(models.Model):
    submission = models.OneToOneField(CodeSubmission, on_delete=models.CASCADE, related_name='analysis')
    hints = models.JSONField(default=list)
    race_conditions = models.JSONField(default=list)
    deadlocks = models.JSONField(default=list)
    missing_sync = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Analysis {self.id} - {len(self.hints)} hints"

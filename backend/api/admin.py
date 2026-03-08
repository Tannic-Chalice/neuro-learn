
from django.contrib import admin
from .models import CodeSubmission, ExecutionResult, AnalysisResult

@admin.register(CodeSubmission)
class CodeSubmissionAdmin(admin.ModelAdmin):
    list_display = ['id', 'language', 'template', 'created_at']
    list_filter = ['language', 'template', 'created_at']
    search_fields = ['code']
    readonly_fields = ['created_at']

@admin.register(ExecutionResult)
class ExecutionResultAdmin(admin.ModelAdmin):
    list_display = ['id', 'submission', 'exit_code', 'execution_time', 'created_at']
    list_filter = ['exit_code', 'created_at']
    readonly_fields = ['created_at']

@admin.register(AnalysisResult)
class AnalysisResultAdmin(admin.ModelAdmin):
    list_display = ['id', 'submission', 'hint_count', 'created_at']
    readonly_fields = ['created_at']
    
    def hint_count(self, obj):
        return len(obj.hints)
    hint_count.short_description = 'Hints'
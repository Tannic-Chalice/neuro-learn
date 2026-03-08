
from rest_framework import serializers
from .models import CodeSubmission, ExecutionResult, AnalysisResult

class CodeSubmissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = CodeSubmission
        fields = ['id', 'language', 'template', 'code', 'created_at']
        read_only_fields = ['id', 'created_at']

class ExecutionResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExecutionResult
        fields = ['id', 'stdout', 'stderr', 'exit_code', 'execution_time', 'memory_used', 'trace_log', 'created_at']
        read_only_fields = ['id', 'created_at']

class AnalysisResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = AnalysisResult
        fields = ['id', 'hints', 'race_conditions', 'deadlocks', 'missing_sync', 'created_at']
        read_only_fields = ['id', 'created_at']

class ExecuteCodeSerializer(serializers.Serializer):
    language = serializers.ChoiceField(choices=['c', 'cpp', 'python', 'java'])
    template = serializers.CharField(max_length=100)
    code = serializers.CharField()
    step_mode = serializers.BooleanField(default=False)
    
    def validate_code(self, value):
        if len(value) > 50000:
            raise serializers.ValidationError("Code is too long (max 50KB)")
        return value

class CompleteExecutionSerializer(serializers.Serializer):
    submission_id = serializers.IntegerField()
    analysis = AnalysisResultSerializer()
    execution = ExecutionResultSerializer(allow_null=True)

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.conf import settings
import json
from pathlib import Path

from .models import CodeSubmission, ExecutionResult, AnalysisResult
from .serializers import (
    CodeSubmissionSerializer, 
    ExecutionResultSerializer,
    AnalysisResultSerializer,
    ExecuteCodeSerializer,
    CompleteExecutionSerializer
)
from executor.docker_executor import DockerExecutor
from analyzer.code_analyzer import CodeAnalyzer
from analyzer.hint_generator import HintGenerator

class CodeExecutionViewSet(viewsets.ViewSet):
    
    @action(detail=False, methods=['post'])
    def execute(self, request):
        """Execute code and return results with analysis"""
        serializer = ExecuteCodeSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        data = serializer.validated_data
        
        try:
            # Save submission
            submission = CodeSubmission.objects.create(
                language=data['language'],
                template=data['template'],
                code=data['code']
            )
            
            # Analyze code
            analyzer = CodeAnalyzer(data['language'])
            analysis = analyzer.analyze(data['code'])
            
            # Generate hints
            hint_gen = HintGenerator()
            hints = hint_gen.generate_hints(analysis)
            
            # Save analysis
            analysis_result = AnalysisResult.objects.create(
                submission=submission,
                hints=hints,
                race_conditions=analysis.get('races', []),
                deadlocks=analysis.get('deadlocks', []),
                missing_sync=analysis.get('missing_sync', [])
            )
            
            # Execute code if Docker enabled
            execution_data = None
            if settings.DOCKER_ENABLED:
                try:
                    executor = DockerExecutor(
                        language=data['language'],
                        timeout=settings.EXECUTION_TIMEOUT
                    )
                    exec_result = executor.execute(data['code'])
                    
                    execution_data = ExecutionResult.objects.create(
                        submission=submission,
                        stdout=exec_result['stdout'],
                        stderr=exec_result['stderr'],
                        exit_code=exec_result['exit_code'],
                        execution_time=exec_result['execution_time'],
                        memory_used=exec_result['memory_used'],
                        trace_log=exec_result['trace_log']
                    )
                except Exception as e:
                    # Create execution result with error
                    execution_data = ExecutionResult.objects.create(
                        submission=submission,
                        stdout='',
                        stderr=f'Execution error: {str(e)}',
                        exit_code=1,
                        execution_time=0.0,
                        memory_used=0,
                        trace_log=[]
                    )
            
            response_data = {
                'submission_id': submission.id,
                'analysis': AnalysisResultSerializer(analysis_result).data,
                'execution': ExecutionResultSerializer(execution_data).data if execution_data else None
            }
            
            return Response(response_data, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response(
                {'error': str(e)}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['get'])
    def templates(self, request):
        """Get code templates"""
        language = request.query_params.get('language', 'c')
        template = request.query_params.get('template', 'producer-consumer')
        
        try:
            templates_path = Path(settings.BASE_DIR) / 'templates' / 'templates.json'
            
            if not templates_path.exists():
                return Response(
                    {'error': 'Templates file not found'},
                    status=status.HTTP_404_NOT_FOUND
                )
            
            with open(templates_path) as f:
                templates = json.load(f)
            
            code = templates.get(template, {}).get(language, '')
            
            if not code:
                return Response(
                    {'error': f'Template not found for {language}/{template}'},
                    status=status.HTTP_404_NOT_FOUND
                )
            
            return Response({
                'template': template,
                'language': language,
                'code': code
            })
            
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class SubmissionViewSet(viewsets.ModelViewSet):
    queryset = CodeSubmission.objects.all()
    serializer_class = CodeSubmissionSerializer
    
    @action(detail=True, methods=['get'])
    def analysis(self, request, pk=None):
        """Get analysis for a submission"""
        submission = self.get_object()
        try:
            analysis = submission.analysis
            return Response(AnalysisResultSerializer(analysis).data)
        except AnalysisResult.DoesNotExist:
            return Response(
                {'error': 'Analysis not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=True, methods=['get'])
    def execution(self, request, pk=None):
        """Get execution result for a submission"""
        submission = self.get_object()
        try:
            execution = submission.execution
            return Response(ExecutionResultSerializer(execution).data)
        except ExecutionResult.DoesNotExist:
            return Response(
                {'error': 'Execution result not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )

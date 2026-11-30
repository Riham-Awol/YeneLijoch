import 'package:dio/dio.dart';

/// A failure from the Little Ethiopia API, normalised from Dio errors.
class ApiException implements Exception {
  const ApiException({
    required this.code,
    required this.message,
    this.statusCode,
    this.fieldErrors = const {},
  });

  factory ApiException.fromDio(DioException e) {
    final res = e.response;
    if (res != null) {
      final data = res.data;
      final err = data is Map && data['error'] is Map
          ? data['error'] as Map
          : const {};
      final details = err['details'];
      final fields = <String, String>{};
      if (details is List) {
        for (final d in details) {
          if (d is Map && d['field'] != null) {
            fields[d['field'].toString()] = d['message'].toString();
          }
        }
      }
      return ApiException(
        code: (err['code'] ?? 'HTTP_${res.statusCode}').toString(),
        message: (err['message'] ?? 'Request failed').toString(),
        statusCode: res.statusCode,
        fieldErrors: fields,
      );
    }
    final timeout =
        e.type == DioExceptionType.connectionTimeout ||
        e.type == DioExceptionType.receiveTimeout;
    return ApiException(
      code: timeout ? 'TIMEOUT' : 'NETWORK_ERROR',
      message: 'Cannot reach the server. Check your internet connection.',
    );
  }

  final String code;
  final String message;
  final int? statusCode;
  final Map<String, String> fieldErrors;

  bool get isNetwork => code == 'NETWORK_ERROR' || code == 'TIMEOUT';

  @override
  String toString() => 'ApiException($code, $statusCode): $message';
}

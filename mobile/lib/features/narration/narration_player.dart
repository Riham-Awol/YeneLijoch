import 'dart:async';

import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:just_audio/just_audio.dart';

/// Narration playback, behind an interface so widget tests can use a fake.
abstract class NarrationPlayer {
  Stream<Duration> get position;
  Stream<bool> get playing;

  /// Fires when a track finishes.
  Stream<void> get completed;

  Future<void> load(String url);
  Future<void> play();
  Future<void> pause();
  Future<void> replay();
  Future<void> stop();
  Future<void> setSpeed(double speed);
  Future<void> dispose();
}

/// just_audio implementation. On Android/iOS tracks go through a disk cache
/// (LockCachingAudioSource) so pages already heard play without a connection,
/// the first step towards offline stories.
class JustAudioNarrationPlayer implements NarrationPlayer {
  final _player = AudioPlayer();
  final _completed = StreamController<void>.broadcast();
  late final StreamSubscription<PlayerState> _sub = _player.playerStateStream
      .listen((s) {
        if (s.processingState == ProcessingState.completed) {
          _completed.add(null);
        }
      });

  @override
  Stream<Duration> get position => _player.positionStream;
  @override
  Stream<bool> get playing => _player.playingStream;
  @override
  Stream<void> get completed {
    _sub;
    return _completed.stream;
  }

  @override
  Future<void> load(String url) async {
    final uri = Uri.parse(url);
    final source = kIsWeb
        ? AudioSource.uri(uri)
        // ignore: experimental_member_use
        : LockCachingAudioSource(uri);
    await _player.setAudioSource(source);
  }

  @override
  Future<void> play() => _player.play();
  @override
  Future<void> pause() => _player.pause();
  @override
  Future<void> replay() async {
    await _player.seek(Duration.zero);
    await _player.play();
  }

  @override
  Future<void> stop() => _player.stop();
  @override
  Future<void> setSpeed(double speed) => _player.setSpeed(speed);
  @override
  Future<void> dispose() async {
    await _sub.cancel();
    await _completed.close();
    await _player.dispose();
  }
}

/// Creates a player per reader screen (overridden in tests).
final narrationPlayerFactoryProvider = Provider<NarrationPlayer Function()>(
  (ref) => JustAudioNarrationPlayer.new,
);

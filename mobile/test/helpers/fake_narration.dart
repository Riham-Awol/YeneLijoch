import 'dart:async';

import 'package:little_ethiopia/features/narration/narration_player.dart';

/// Records what the reader asks the player to do.
class FakeNarrationPlayer implements NarrationPlayer {
  final calls = <String>[];
  final _position = StreamController<Duration>.broadcast(sync: true);
  final _playing = StreamController<bool>.broadcast(sync: true);
  final _completed = StreamController<void>.broadcast(sync: true);
  bool isPlaying = false;

  void emitPosition(int ms) => _position.add(Duration(milliseconds: ms));

  @override
  Stream<Duration> get position => _position.stream;
  @override
  Stream<bool> get playing => _playing.stream;
  @override
  Stream<void> get completed => _completed.stream;

  void _set(bool p) {
    isPlaying = p;
    _playing.add(p);
  }

  @override
  Future<void> load(String url) async => calls.add('load:$url');
  @override
  Future<void> play() async {
    calls.add('play');
    _set(true);
  }

  @override
  Future<void> pause() async {
    calls.add('pause');
    _set(false);
  }

  @override
  Future<void> replay() async {
    calls.add('replay');
    _set(true);
  }

  @override
  Future<void> stop() async {
    calls.add('stop');
    _set(false);
  }

  @override
  Future<void> setSpeed(double speed) async => calls.add('speed:$speed');
  @override
  Future<void> dispose() async => calls.add('dispose');
}

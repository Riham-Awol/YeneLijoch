import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/widgets/app_button.dart';
import '../../../core/widgets/brand_logo.dart';
import '../../../l10n/app_localizations.dart';
import '../../library/presentation/widgets/library_widgets.dart';
import '../../../core/l10n/app_locales.dart';
import '../../library/application/library_providers.dart';
import '../../narration/narration_player.dart';
import '../../profiles/application/profiles_controller.dart';
import '../../profiles/domain/child_profile.dart';
import '../application/stories_providers.dart';
import '../data/stories_repository.dart';
import '../domain/story_models.dart';
import 'widgets/story_image.dart';

/// Loads the story in the chosen language, then shows the full-screen reader.
/// Switching language reloads the text and narration but keeps the reader (and its page).
class StoryReaderScreen extends ConsumerStatefulWidget {
  const StoryReaderScreen({super.key, required this.slug, this.startPage = 1});
  final String slug;
  final int startPage;

  @override
  ConsumerState<StoryReaderScreen> createState() => _StoryReaderScreenState();
}

class _StoryReaderScreenState extends ConsumerState<StoryReaderScreen> {
  late String _lang = ref.read(libraryContextProvider).lang;
  StoryDetail? _last;

  @override
  Widget build(BuildContext context) {
    final key = '${widget.slug}|$_lang';
    final detail = ref.watch(storyInLanguageProvider(key));
    _last = detail.value ?? _last;
    return Scaffold(
      backgroundColor: AppColors.ink,
      body: _last != null
          ? StoryReader(
              key: ValueKey('reader-${widget.slug}'),
              story: _last!,
              startPage: widget.startPage,
              onLanguageChange: (l) => setState(() => _lang = l),
            )
          : AsyncBody(
              value: detail,
              onRetry: () => ref.invalidate(storyInLanguageProvider(key)),
              builder: (_) => const SizedBox.shrink(),
            ),
    );
  }
}

class StoryReader extends ConsumerStatefulWidget {
  const StoryReader({
    super.key,
    required this.story,
    this.startPage = 1,
    this.onLanguageChange,
  });
  final StoryDetail story;
  final int startPage;
  final ValueChanged<String>? onLanguageChange;

  @override
  ConsumerState<StoryReader> createState() => _StoryReaderState();
}

class _StoryReaderState extends ConsumerState<StoryReader> {
  late final PageController _pages;
  late int _index;
  bool _paused = false;
  String? _bookmarkedSlideId;
  bool _bookmarkKnown = false;
  Timer? _saveTimer;
  String? _pendingSlideId;
  // Captured up front: dispose() must not touch `ref`.
  late final StoriesRepository _repo = ref.read(storiesRepositoryProvider);
  late final String? _childId = ref.read(activeChildProvider).value?.id;

  // ── Narration ──
  late final NarrationPlayer _player = ref.read(
    narrationPlayerFactoryProvider,
  )();
  late final NarrationMode _mode =
      ref.read(activeChildProvider).value?.narrationMode ?? NarrationMode.onTap;
  final List<StreamSubscription<Object?>> _subs = [];
  bool _audioPlaying = false;
  int _positionMs = 0;
  double _speed = 1.0;
  String? _loadedUrl;

  List<StorySlideView> get _slides => widget.story.slides;
  int get _endIndex => _slides.length; // the "The End" page

  @override
  void initState() {
    super.initState();
    _index = (widget.startPage - 1).clamp(0, math.max(0, _slides.length - 1));
    _pages = PageController(initialPage: _index);
    _repo;
    _childId;
    _subs
      ..add(
        _player.playing.listen(
          (p) => mounted ? setState(() => _audioPlaying = p) : null,
        ),
      )
      ..add(
        _player.position.listen((d) {
          // Only rebuild for highlighting when this page actually has timing data.
          if (mounted && _currentNarration?.timings != null) {
            setState(() => _positionMs = d.inMilliseconds);
          }
        }),
      );
    SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _queueSave(immediate: true);
      _precacheAround();
      _prepareNarration();
    });
  }

  @override
  void didUpdateWidget(covariant StoryReader old) {
    super.didUpdateWidget(old);
    // Language switched: same page, new text and narration.
    if (old.story.card.language != widget.story.card.language ||
        !identical(old.story, widget.story)) {
      _loadedUrl = null;
      _prepareNarration();
    }
  }

  SlideNarrationView? get _currentNarration =>
      _index < _slides.length ? _slides[_index].narration : null;

  /// Loads this page's narration and, in automatic mode, starts it.
  Future<void> _prepareNarration() async {
    final n = _currentNarration;
    _positionMs = 0;
    if (n == null || _mode == NarrationMode.off) {
      await _player.stop();
      _loadedUrl = null;
      return;
    }
    try {
      if (_loadedUrl != n.url) {
        await _player.stop();
        await _player.load(n.url);
        await _player.setSpeed(_speed);
        _loadedUrl = n.url;
      }
      if (_mode == NarrationMode.auto && !_paused && mounted) {
        await _player.play();
      }
    } catch (_) {
      _loadedUrl =
          null; // offline or unsupported: reading still works without sound
    }
  }

  Future<void> _togglePlay() async {
    if (_audioPlaying) return _player.pause();
    if (_loadedUrl == null) await _prepareNarration();
    if (_loadedUrl != null) await _player.play();
  }

  Future<void> _cycleSpeed() async {
    const speeds = [0.75, 1.0, 1.25];
    setState(
      () => _speed = speeds[(speeds.indexOf(_speed) + 1) % speeds.length],
    );
    await _player.setSpeed(_speed);
  }

  void _chooseLanguage() {
    final t = AppLocalizations.of(context);
    showModalBottomSheet<void>(
      context: context,
      showDragHandle: true,
      builder: (ctx) => SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              t.narrationLanguage,
              style: Theme.of(ctx).textTheme.titleLarge,
            ),
            const SizedBox(height: 8),
            for (final code in widget.story.availableLanguages)
              ListTile(
                key: ValueKey('reader-lang-$code'),
                minTileHeight: 56,
                leading: Icon(
                  code == widget.story.card.language
                      ? Icons.radio_button_checked
                      : Icons.radio_button_off,
                  color: AppColors.brand,
                ),
                title: Text(
                  AppLanguage.fromCode(code).nativeName,
                  style: Theme.of(ctx).textTheme.titleMedium,
                ),
                trailing: widget.story.narrationLanguages.contains(code)
                    ? const Icon(Icons.volume_up_rounded)
                    : null,
                onTap: () {
                  Navigator.pop(ctx);
                  if (code != widget.story.card.language) {
                    widget.onLanguageChange?.call(code);
                  }
                },
              ),
            const SizedBox(height: 12),
          ],
        ),
      ),
    );
  }

  @override
  void dispose() {
    for (final s in _subs) {
      s.cancel();
    }
    _player.dispose();
    _flushSave();
    _pages.dispose();
    SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
    super.dispose();
  }

  /// Saves the position shortly after the page settles (one request per page turn burst).
  void _queueSave({bool immediate = false, bool completed = false}) {
    if (_index >= _slides.length && !completed) return;
    _pendingSlideId = _slides[math.min(_index, _slides.length - 1)].id;
    _saveTimer?.cancel();
    if (immediate || completed) {
      _flushSave(completed: completed);
    } else {
      _saveTimer = Timer(const Duration(milliseconds: 600), _flushSave);
    }
  }

  void _flushSave({bool completed = false}) {
    _saveTimer?.cancel();
    final slideId = _pendingSlideId;
    final childId = _childId;
    if (slideId == null || childId == null) return;
    _pendingSlideId = null;
    unawaited(
      _repo
          .saveProgress(
            childId,
            widget.story.card.id,
            slideId,
            completed: completed,
          )
          .then((_) {
            if (mounted) ref.invalidate(continueReadingProvider);
          })
          .catchError((Object _) => null as dynamic),
    ); // offline: the next page turn will try again
  }

  void _precacheAround() {
    for (final i in [_index + 1, _index + 2, _index - 1]) {
      if (i >= 0 && i < _slides.length) {
        precacheStoryImage(context, _slides[i].illustration);
      }
    }
  }

  void _onPageChanged(int i) {
    setState(() => _index = i);
    HapticFeedback.selectionClick();
    _prepareNarration();
    if (i == _endIndex) {
      _queueSave(completed: true);
    } else {
      _queueSave();
      _precacheAround();
    }
  }

  void _go(int delta) {
    final target = (_index + delta).clamp(0, _endIndex);
    _pages.animateToPage(
      target,
      duration: const Duration(milliseconds: 450),
      curve: Curves.easeOutCubic,
    );
  }

  Future<bool> _confirmExit() async {
    final t = AppLocalizations.of(context);
    final leave = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        icon: const Icon(
          Icons.bookmark_rounded,
          color: AppColors.brand,
          size: 40,
        ),
        title: Text(t.exitStoryTitle),
        content: Text(t.exitStoryBody),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: Text(t.resumeReading),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: Text(t.exitStory),
          ),
        ],
      ),
    );
    return leave == true;
  }

  Future<void> _exit() async {
    if (_index == _endIndex || await _confirmExit()) {
      _flushSave();
      if (mounted) context.pop();
    }
  }

  Future<void> _toggleBookmark() async {
    final childId = _childId;
    if (childId == null || _index >= _slides.length) return;
    final repo = _repo;
    final slideId = _slides[_index].id;
    final removing = _bookmarkedSlideId == slideId;
    setState(() => _bookmarkedSlideId = removing ? null : slideId);
    try {
      removing
          ? await repo.removeBookmark(childId, widget.story.card.id)
          : await repo.bookmark(
              childId,
              widget.story.card.id,
              slideId: slideId,
            );
      ref.invalidate(bookmarksProvider);
    } catch (_) {
      if (mounted) {
        setState(() => _bookmarkedSlideId = removing ? slideId : null);
      }
    }
  }

  /// The characters being spoken right now, only when the track has real timing data.
  TextRange? _activeRange(StorySlideView slide) {
    final timings = slide.narration?.timings;
    if (timings == null || !_audioPlaying && _positionMs == 0) return null;
    for (final t in timings) {
      if (_positionMs >= t.startMs &&
          _positionMs < t.endMs &&
          t.end <= slide.text.length) {
        return TextRange(start: t.start, end: t.end);
      }
    }
    return null;
  }

  void _showFact(SlideFact fact) {
    final t = AppLocalizations.of(context);
    showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        icon: const Icon(
          Icons.lightbulb_rounded,
          color: AppColors.sun,
          size: 48,
        ),
        title: Text(t.factsTitle),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(fact.title, style: Theme.of(ctx).textTheme.titleLarge),
            const SizedBox(height: 8),
            Text(fact.body, style: Theme.of(ctx).textTheme.bodyLarge),
            if (fact.isSample) ...[
              const SizedBox(height: 10),
              Text(
                t.sampleNotice,
                style: const TextStyle(
                  color: Color(0xFF7B4FD6),
                  fontWeight: FontWeight.w700,
                ),
              ),
            ],
          ],
        ),
        actions: [
          FilledButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text(t.done),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final t = AppLocalizations.of(context);
    if (!_bookmarkKnown) {
      final favs = ref.watch(bookmarksProvider).value;
      if (favs != null) {
        _bookmarkKnown = true;
        _bookmarkedSlideId = favs
            .where((b) => b.story.id == widget.story.card.id)
            .firstOrNull
            ?.slideId;
      }
    }
    final total = _slides.length;
    final atEnd = _index == _endIndex;
    final isBookmarked = !atEnd && _bookmarkedSlideId == _slides[_index].id;

    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _exit();
      },
      child: Stack(
        children: [
          PageView.builder(
            key: const ValueKey('story-pages'),
            controller: _pages,
            physics: _paused
                ? const NeverScrollableScrollPhysics()
                : const PageScrollPhysics(),
            itemCount: total + 1,
            onPageChanged: _onPageChanged,
            itemBuilder: (context, i) => _PageTurn(
              controller: _pages,
              index: i,
              child: i == _endIndex
                  ? _EndPage(
                      title: widget.story.card.title,
                      onReadAgain: () => _pages.jumpToPage(0),
                      onExit: () => context.pop(),
                    )
                  : _SlidePage(
                      slide: _slides[i],
                      onFact: _showFact,
                      highlight: i == _index ? _activeRange(_slides[i]) : null,
                    ),
            ),
          ),
          // Top controls
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.all(AppSpacing.sm),
              child: Row(
                children: [
                  _RoundButton(
                    key: const ValueKey('reader-close'),
                    icon: Icons.close_rounded,
                    label: t.closeLabel,
                    onPressed: _exit,
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Semantics(
                      label: atEnd ? t.theEnd : t.pageOf(_index + 1, total),
                      child: ExcludeSemantics(
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            ClipRRect(
                              borderRadius: BorderRadius.circular(99),
                              child: LinearProgressIndicator(
                                value: atEnd ? 1 : (_index + 1) / total,
                                minHeight: 10,
                                backgroundColor: Colors.white.withValues(
                                  alpha: 0.5,
                                ),
                                color: AppColors.sun,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 10,
                                vertical: 2,
                              ),
                              decoration: BoxDecoration(
                                color: Colors.black.withValues(alpha: 0.45),
                                borderRadius: BorderRadius.circular(99),
                              ),
                              child: Text(
                                atEnd ? t.theEnd : '${_index + 1} / $total',
                                key: const ValueKey('page-indicator'),
                                style: const TextStyle(
                                  color: Colors.white,
                                  fontWeight: FontWeight.w800,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  if (!atEnd)
                    _RoundButton(
                      key: const ValueKey('reader-bookmark'),
                      icon: isBookmarked
                          ? Icons.bookmark_rounded
                          : Icons.bookmark_border_rounded,
                      label: isBookmarked ? t.removeBookmark : t.bookmarkPage,
                      active: isBookmarked,
                      onPressed: _toggleBookmark,
                    ),
                  const SizedBox(width: 8),
                  _RoundButton(
                    key: const ValueKey('reader-pause'),
                    icon: Icons.pause_rounded,
                    label: t.pauseLabel,
                    onPressed: () {
                      _player.pause();
                      setState(() => _paused = true);
                    },
                  ),
                ],
              ),
            ),
          ),
          // Previous / next
          if (!atEnd)
            Positioned(
              left: 0,
              right: 0,
              bottom: 0,
              child: SafeArea(
                child: Padding(
                  padding: const EdgeInsets.all(AppSpacing.md),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Wrap(
                        alignment: WrapAlignment.center,
                        spacing: 8,
                        runSpacing: 8,
                        children: [
                          if (_mode != NarrationMode.off &&
                              _currentNarration != null) ...[
                            _RoundButton(
                              key: const ValueKey('narration-play'),
                              icon: _audioPlaying
                                  ? Icons.pause_rounded
                                  : Icons.volume_up_rounded,
                              label: _audioPlaying
                                  ? t.pauseNarration
                                  : t.playNarration,
                              size: 64,
                              active: _audioPlaying,
                              onPressed: _togglePlay,
                            ),
                            _RoundButton(
                              key: const ValueKey('narration-replay'),
                              icon: Icons.replay_rounded,
                              label: t.replayNarration,
                              onPressed: () => _player.replay(),
                            ),
                            _PillButton(
                              key: const ValueKey('narration-speed'),
                              text: '${_speed == 1.0 ? '1' : _speed}×',
                              label: t.narrationSpeed,
                              onPressed: _cycleSpeed,
                            ),
                          ],
                          if (widget.story.availableLanguages.length > 1) ...[
                            _PillButton(
                              key: const ValueKey('reader-language'),
                              text: widget.story.card.language.toUpperCase(),
                              label: t.narrationLanguage,
                              onPressed: _chooseLanguage,
                            ),
                          ],
                        ],
                      ),
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          _RoundButton(
                            key: const ValueKey('reader-prev'),
                            icon: Icons.arrow_back_rounded,
                            label: t.previousPage,
                            size: 64,
                            onPressed: _index == 0 ? null : () => _go(-1),
                          ),
                          const Spacer(),
                          _RoundButton(
                            key: const ValueKey('reader-next'),
                            icon: Icons.arrow_forward_rounded,
                            label: t.nextPage,
                            size: 64,
                            primary: true,
                            onPressed: () => _go(1),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
            ),
          if (_paused)
            _PauseOverlay(
              onResume: () {
                setState(() => _paused = false);
                if (_mode == NarrationMode.auto && _loadedUrl != null) {
                  _player.play();
                }
              },
              onExit: _exit,
            ),
        ],
      ),
    );
  }
}

/// A light 3D page-turn effect driven by the PageView position (cheap: one transform per page).
class _PageTurn extends StatelessWidget {
  const _PageTurn({
    required this.controller,
    required this.index,
    required this.child,
  });
  final PageController controller;
  final int index;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final reduceMotion = MediaQuery.of(context).disableAnimations;
    if (reduceMotion) return child;
    return AnimatedBuilder(
      animation: controller,
      child: RepaintBoundary(child: child),
      builder: (context, child) {
        var page = index.toDouble();
        if (controller.hasClients && controller.position.haveDimensions) {
          page = controller.page ?? page;
        }
        final delta = (index - page).clamp(-1.0, 1.0);
        final m = Matrix4.identity()
          ..setEntry(3, 2, 0.0012)
          ..rotateY(delta * -0.45);
        return Opacity(
          opacity: (1 - delta.abs() * 0.5).clamp(0.0, 1.0),
          child: Transform(
            transform: m,
            alignment: delta > 0 ? Alignment.centerLeft : Alignment.centerRight,
            child: child,
          ),
        );
      },
    );
  }
}

class _SlidePage extends StatelessWidget {
  const _SlidePage({required this.slide, required this.onFact, this.highlight});
  final StorySlideView slide;
  final void Function(SlideFact) onFact;

  /// Read-along range (only when narration timings exist).
  final TextRange? highlight;

  @override
  Widget build(BuildContext context) {
    final t = AppLocalizations.of(context);
    final text = Theme.of(context).textTheme;
    final panel = Container(
      padding: const EdgeInsets.fromLTRB(20, 18, 20, 18),
      decoration: BoxDecoration(
        color: AppColors.cream.withValues(alpha: 0.96),
        borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (highlight == null)
            Text(
              slide.text,
              key: const ValueKey('slide-text'),
              style: text.headlineSmall?.copyWith(
                fontWeight: FontWeight.w600,
                height: 1.45,
              ),
            )
          else
            Text.rich(
              key: const ValueKey('slide-text-highlighted'),
              TextSpan(
                style: text.headlineSmall?.copyWith(
                  fontWeight: FontWeight.w600,
                  height: 1.45,
                ),
                children: [
                  TextSpan(text: slide.text.substring(0, highlight!.start)),
                  TextSpan(
                    text: slide.text.substring(
                      highlight!.start,
                      highlight!.end,
                    ),
                    style: const TextStyle(
                      backgroundColor: AppColors.sunSoft,
                      color: AppColors.brandDark,
                    ),
                  ),
                  TextSpan(text: slide.text.substring(highlight!.end)),
                ],
              ),
            ),
          for (final d in slide.dialogue)
            Container(
              margin: const EdgeInsets.only(top: 10),
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: const BorderRadius.only(
                  topRight: Radius.circular(18),
                  bottomLeft: Radius.circular(18),
                  bottomRight: Radius.circular(18),
                ),
                boxShadow: const [
                  BoxShadow(color: Color(0x14000000), blurRadius: 6),
                ],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    d.characterName,
                    style: const TextStyle(
                      color: AppColors.brandDark,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  Text('“${d.line}”', style: text.titleLarge),
                ],
              ),
            ),
          if (slide.fact != null) ...[
            const SizedBox(height: 12),
            FilledButton.tonalIcon(
              key: ValueKey('fact-${slide.id}'),
              style: FilledButton.styleFrom(
                backgroundColor: AppColors.sunSoft,
                foregroundColor: AppColors.ink,
                minimumSize: const Size(56, 56),
              ),
              onPressed: () => onFact(slide.fact!),
              icon: const Icon(Icons.lightbulb_rounded, color: AppColors.sun),
              label: Text(t.factsTitle),
            ),
          ],
        ],
      ),
    );

    return LayoutBuilder(
      builder: (context, c) {
        final landscape = c.maxWidth > c.maxHeight;
        if (landscape) {
          return Stack(
            fit: StackFit.expand,
            children: [
              StoryImageView(image: slide.illustration),
              Align(
                alignment: Alignment.bottomCenter,
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(96, 0, 96, 24),
                  child: ConstrainedBox(
                    constraints: BoxConstraints(
                      maxWidth: 760,
                      maxHeight: c.maxHeight * 0.45,
                    ),
                    child: SingleChildScrollView(child: panel),
                  ),
                ),
              ),
            ],
          );
        }
        return Column(
          children: [
            SizedBox(
              height: c.maxHeight * 0.56,
              width: double.infinity,
              child: StoryImageView(image: slide.illustration),
            ),
            Expanded(
              child: Container(
                color: AppColors.cream,
                width: double.infinity,
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(12, 12, 12, 110),
                  child: panel,
                ),
              ),
            ),
          ],
        );
      },
    );
  }
}

class _EndPage extends StatelessWidget {
  const _EndPage({
    required this.title,
    required this.onReadAgain,
    required this.onExit,
  });
  final String title;
  final VoidCallback onReadAgain;
  final VoidCallback onExit;

  @override
  Widget build(BuildContext context) {
    final t = AppLocalizations.of(context);
    return Container(
      color: AppColors.cream,
      alignment: Alignment.center,
      padding: const EdgeInsets.all(AppSpacing.lg),
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 480),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const BrandLogo(size: 110),
            const SizedBox(height: 20),
            Text(t.theEnd, style: Theme.of(context).textTheme.displayMedium),
            const SizedBox(height: 8),
            Text(
              title,
              style: Theme.of(context).textTheme.titleLarge,
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 8),
            Text(
              t.wellDoneReading,
              style: Theme.of(context).textTheme.bodyLarge,
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 28),
            AppButton(
              key: const ValueKey('read-again'),
              label: t.readAgain,
              icon: Icons.replay_rounded,
              onPressed: onReadAgain,
            ),
            const SizedBox(height: 12),
            AppButton(
              key: const ValueKey('back-to-stories'),
              label: t.backToStories,
              variant: AppButtonVariant.secondary,
              onPressed: onExit,
            ),
          ],
        ),
      ),
    );
  }
}

class _PauseOverlay extends StatelessWidget {
  const _PauseOverlay({required this.onResume, required this.onExit});
  final VoidCallback onResume;
  final VoidCallback onExit;

  @override
  Widget build(BuildContext context) {
    final t = AppLocalizations.of(context);
    return Positioned.fill(
      child: ColoredBox(
        color: const Color(0xCC2B1D14),
        child: Center(
          child: Padding(
            padding: const EdgeInsets.all(AppSpacing.lg),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(
                    Icons.pause_circle_filled_rounded,
                    color: AppColors.sun,
                    size: 96,
                  ),
                  const SizedBox(height: 12),
                  Text(
                    t.pausedTitle,
                    style: Theme.of(context).textTheme.displayMedium
                        ?.copyWith(color: Colors.white),
                  ),
                  const SizedBox(height: 28),
                  AppButton(
                    key: const ValueKey('reader-resume'),
                    label: t.resumeReading,
                    icon: Icons.play_arrow_rounded,
                    variant: AppButtonVariant.accent,
                    onPressed: onResume,
                  ),
                  const SizedBox(height: 12),
                  AppButton(
                    label: t.exitStory,
                    variant: AppButtonVariant.secondary,
                    onPressed: onExit,
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _RoundButton extends StatelessWidget {
  const _RoundButton({
    super.key,
    required this.icon,
    required this.label,
    required this.onPressed,
    this.size = 56,
    this.primary = false,
    this.active = false,
  });
  final IconData icon;
  final String label;
  final VoidCallback? onPressed;
  final double size;
  final bool primary;
  final bool active;

  @override
  Widget build(BuildContext context) => Tooltip(
    message: label,
    child: Semantics(
      button: true,
      label: label,
      enabled: onPressed != null,
      child: Material(
        color: primary
            ? AppColors.brand
            : (active ? AppColors.sun : Colors.white.withValues(alpha: 0.92)),
        shape: const CircleBorder(),
        elevation: 2,
        child: InkWell(
          customBorder: const CircleBorder(),
          onTap: onPressed,
          child: SizedBox.square(
            dimension: size,
            child: Icon(
              icon,
              size: size * 0.5,
              color: onPressed == null
                  ? AppColors.line
                  : (primary ? Colors.white : AppColors.ink),
            ),
          ),
        ),
      ),
    ),
  );
}

class _PillButton extends StatelessWidget {
  const _PillButton({
    super.key,
    required this.text,
    required this.label,
    required this.onPressed,
  });
  final String text;
  final String label;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) => Tooltip(
    message: label,
    child: Semantics(
      button: true,
      label: '$label: $text',
      excludeSemantics: true,
      child: Material(
        color: Colors.white.withValues(alpha: 0.92),
        shape: const StadiumBorder(),
        elevation: 2,
        child: InkWell(
          customBorder: const StadiumBorder(),
          onTap: onPressed,
          child: Container(
            constraints: const BoxConstraints(minWidth: 56, minHeight: 56),
            padding: const EdgeInsets.symmetric(horizontal: 14),
            alignment: Alignment.center,
            child: Text(
              text,
              style: const TextStyle(
                fontWeight: FontWeight.w900,
                fontSize: 18,
                color: AppColors.ink,
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

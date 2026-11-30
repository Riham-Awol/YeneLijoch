import 'package:cupertino_ui/cupertino_ui.dart'
    show CupertinoPageTransitionsBuilder;
import 'package:material_ui/material_ui.dart';

import 'app_colors.dart';
import 'app_spacing.dart';

/// Nunito covers English and Afaan Oromoo (Latin script); Noto Sans Ethiopic
/// is the fallback that renders Amharic (Ge'ez). Both are bundled.
const kFontFamily = 'Nunito';
const kFontFallback = ['NotoSansEthiopic'];

abstract final class AppTheme {
  static ThemeData light() {
    final scheme = ColorScheme.fromSeed(
      seedColor: AppColors.brand,
      primary: AppColors.brand,
      secondary: AppColors.sun,
      tertiary: AppColors.berbere,
      surface: AppColors.card,
      error: AppColors.error,
    );

    TextStyle s(double size, FontWeight w, {double height = 1.25}) => TextStyle(
      fontFamily: kFontFamily,
      fontFamilyFallback: kFontFallback,
      fontSize: size,
      fontWeight: w,
      height: height,
      color: AppColors.ink,
    );

    final text = TextTheme(
      displayLarge: s(44, FontWeight.w800, height: 1.1),
      displayMedium: s(36, FontWeight.w800, height: 1.1),
      headlineLarge: s(30, FontWeight.w800),
      headlineMedium: s(26, FontWeight.w800),
      headlineSmall: s(22, FontWeight.w700),
      titleLarge: s(20, FontWeight.w700),
      titleMedium: s(18, FontWeight.w700),
      titleSmall: s(16, FontWeight.w700),
      bodyLarge: s(18, FontWeight.w500, height: 1.4),
      bodyMedium: s(16, FontWeight.w500, height: 1.4),
      bodySmall: s(14, FontWeight.w500, height: 1.35),
      labelLarge: s(18, FontWeight.w800),
      labelMedium: s(15, FontWeight.w700),
      labelSmall: s(13, FontWeight.w700),
    );

    final rounded = RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
    );
    const buttonSize = Size(64, AppSpacing.minTouchTarget);

    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: AppColors.cream,
      fontFamily: kFontFamily,
      fontFamilyFallback: kFontFallback,
      textTheme: text,
      materialTapTargetSize: MaterialTapTargetSize.padded,
      appBarTheme: AppBarTheme(
        backgroundColor: AppColors.cream,
        foregroundColor: AppColors.ink,
        elevation: 0,
        centerTitle: true,
        titleTextStyle: text.titleLarge,
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          minimumSize: buttonSize,
          shape: rounded,
          textStyle: text.labelLarge,
          padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          minimumSize: buttonSize,
          shape: rounded,
          textStyle: text.labelLarge,
          foregroundColor: AppColors.ink,
          side: const BorderSide(color: AppColors.line, width: 2),
          backgroundColor: Colors.white,
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          minimumSize: const Size(48, 48),
          textStyle: text.labelMedium,
          foregroundColor: AppColors.brandDark,
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: Colors.white,
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 20,
          vertical: 18,
        ),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          borderSide: const BorderSide(color: AppColors.line, width: 2),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          borderSide: const BorderSide(color: AppColors.line, width: 2),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          borderSide: const BorderSide(color: AppColors.brand, width: 2.5),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          borderSide: const BorderSide(color: AppColors.error, width: 2),
        ),
        labelStyle: text.bodyMedium?.copyWith(color: AppColors.inkMuted),
      ),
      cardTheme: CardThemeData(
        color: AppColors.card,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
          side: const BorderSide(color: AppColors.line, width: 2),
        ),
      ),
      chipTheme: ChipThemeData(
        shape: StadiumBorder(
          side: const BorderSide(color: AppColors.line, width: 2),
        ),
        labelStyle: text.labelMedium,
        padding: const EdgeInsets.all(10),
      ),
      snackBarTheme: SnackBarThemeData(
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
        ),
      ),
      pageTransitionsTheme: const PageTransitionsTheme(
        builders: {
          TargetPlatform.android: FadeForwardsPageTransitionsBuilder(),
          TargetPlatform.iOS: CupertinoPageTransitionsBuilder(),
        },
      ),
    );
  }
}

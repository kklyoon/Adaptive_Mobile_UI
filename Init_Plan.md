# 프로젝트 목적

다양한 화면 폭, 특히 Android 폴더블 폰을 포함하는 앱 UI를 설계할 때 디자이너와 개발자가 공통 기준으로 참고할 수 있는 공개 웹페이지를 만든다.

주요 목적은 다음과 같다.

- 스마트폰, 폴더블, 태블릿 등 서로 다른 화면 크기에 대응하는 UI 설계 원칙 설명
- 화면 전체를 단순 비례 확대/축소하는 방식의 문제점 설명
- 풀스크린 벡터 배경, 중앙 벡터 오브젝트, 상단/하단 UI 컴포넌트가 있는 화면의 Adaptive Layout 설계 방법 설명
- Galaxy Z Fold와 같은 폴더블에서 Folded / Unfolded / Multi-window 상태 변화에 대응하는 방법 설명
- 디자이너가 Figma에서 어떤 Resize Rule과 Constraint를 정의해야 하는지 안내
- Flutter 또는 Android 개발자가 실제 레이아웃 구현 시 참고할 수 있는 구조 제공

대상 독자는 모바일 앱 디자이너와 Android / Flutter 개발자다.

페이지의 톤은 기술 문서와 디자인 가이드의 중간 정도로 한다. 너무 딱딱한 API 문서처럼 만들지 말고, 시각적인 다이어그램과 Before / After 예제를 적극적으로 사용한다.

---

# 핵심 메시지

이 페이지에서 가장 강조해야 하는 원칙은 다음 문장이다.

> 다양한 화면 크기에 대응할 때 화면 전체를 하나의 이미지처럼 비례 확대하거나 축소하지 않는다. 배경, 주요 콘텐츠, 일러스트레이션, 상단 UI, 하단 UI에 각각 다른 Resize Rule을 적용한다.

특히 Android Foldable 대응은 특정 Galaxy 모델을 감지하여 별도 디자인을 만드는 방식이 아니라 다음 값을 중심으로 판단해야 한다.

- 현재 Window Width
- 현재 Window Height
- Orientation
- Fold / Hinge 상태
- Window Size Class
- Multi-window 여부

즉 Device-based design이 아니라 Window-based adaptive design을 기본 원칙으로 한다.

---

# 페이지 구조

## 1. 왜 단순 Responsive Scaling으로는 부족한가

일반 스마트폰 화면을 기준으로 디자인한 뒤 Galaxy Z Fold를 펼쳤을 때 모든 요소를 화면 비율에 맞게 확대하면 문제가 발생한다.

예:

모바일:

```text
┌────────────────┐
│ Header         │
│                │
│   Illustration │
│                │
│                │
│ Bottom UI      │
└────────────────┘
```

Fold 펼침 상태에서 단순 확대:

```text
┌────────────────────────────────────┐
│ Header                             │
│                                    │
│          Huge Illustration         │
│                                    │
│                                    │
│ Bottom UI                          │
└────────────────────────────────────┘
```

문제점:

- 중앙 일러스트레이션이 지나치게 커짐
- 버튼과 입력 UI가 화면 전체 폭을 차지함
- 화면 여백이 의미 없이 늘어남
- 요소 간 시각적 관계가 깨짐
- Fold를 펼쳤을 때 앱이 단순히 확대된 모바일 앱처럼 보임

따라서 각 요소별로 서로 다른 Adaptive Rule이 필요하다.

---

# 2. 화면을 4개 레이어로 나눈다

기본 구조:

```text
Stack
│
├── Background Layer
│
├── Content Safe Area
│      └── Center Illustration
│
├── Top UI
│
└── Bottom UI
```

각 레이어에는 서로 다른 규칙을 적용한다.

---

# 3. Background Vector

배경은 전체 Window를 항상 채운다.

권장 방식:

- Full screen
- Aspect ratio 유지
- Cover / Crop 허용
- 화면 비율이 달라져도 빈 공간이 생기지 않도록 한다

Flutter 기준 개념:

```dart
Positioned.fill(
  child: SvgPicture.asset(
    'background.svg',
    fit: BoxFit.cover,
  ),
)
```

디자인 원칙:

배경 가장자리에 반드시 보여야 하는 중요한 그래픽 요소를 배치하지 않는다.

잘못된 배경:

```text
★────────────────────●
│                    │
│                    │
▲────────────────────◆
```

★, ●, ▲, ◆가 모두 보여야 하는 구조라면 Aspect Ratio 변경 시 문제가 발생한다.

좋은 배경은 일부가 잘려도 디자인 의미가 유지되어야 한다.

즉 Background Asset은 decorative asset으로 취급한다.

---

# 4. 중앙 Vector / Illustration

가운데 주요 벡터 오브젝트는 화면 폭에 비례해 무한정 확대하지 않는다.

잘못된 방식:

```text
screen width 390
object width 240

screen width 800
object width 492
```

폴더블을 펼쳤다고 해서 일러스트레이션이 약 두 배 커지면 일반적으로 지나치게 커 보인다.

권장 방식:

- Aspect ratio 유지
- Available Width에 따라 일부 확대
- Available Height도 고려
- Max Width / Max Height 설정
- 일정 크기 이상에서는 더 이상 확대하지 않는다

예:

```text
Phone:
object width = min(screenWidth × 0.65, 320dp)

Fold:
object width = min(screenWidth × 0.45, 400dp)

Tablet:
max width = 400dp
```

개념적으로:

```dart
final objectSize = min(
  availableWidth * 0.5,
  availableHeight * 0.45,
);
```

그리고 최대값을 추가로 제한한다.

---

# 5. 상단 UI는 Top Anchor

Header, Back Button, Title, Settings 등의 상단 UI는 전체 화면 비율에 따라 이동시키지 않는다.

권장 규칙:

```text
SafeArea Top
+
16~24dp spacing
```

즉:

```text
┌──────────────────────────┐
│ ← Back             Menu  │
│                          │
```

화면 높이가 증가한다고 `screenHeight × 0.05` 같은 방식으로 여백을 계속 증가시키지 않는다.

디자인 토큰 기반 spacing을 사용한다.

---

# 6. 하단 UI는 Bottom Anchor

CTA 버튼, 페이지 indicator, 하단 컨트롤 등은 Bottom Safe Area 기준으로 배치한다.

권장:

```text
SafeArea Bottom
+
16~32dp spacing
```

특히 폴더블이나 태블릿에서 버튼을 전체 화면 폭으로 확장하지 않는다.

잘못된 예:

```text
┌─────────────────────────────────────┐
│              CONTINUE               │
└─────────────────────────────────────┘
```

권장:

```text
            ┌──────────────────┐
            │     CONTINUE     │
            └──────────────────┘
```

예:

```dart
ConstrainedBox(
  constraints: const BoxConstraints(
    maxWidth: 480,
  ),
  child: ContinueButton(),
)
```

---

# 7. 중앙 오브젝트의 Center 기준

단순히 화면 전체의 정확한 중앙에 배치하는 것도 항상 정답은 아니다.

실제 화면은:

```text
┌───────────────────┐
│ Header            │
│                   │
│                   │
│      OBJECT       │
│                   │
│                   │
│ Bottom Controls   │
└───────────────────┘
```

이므로 Object는 전체 화면 중앙보다는 다음 영역의 중앙에 위치하는 것이 자연스럽다.

```text
Header Bottom
↓
Available Content Area
↑
Bottom Controls Top
```

즉:

> Center Illustration은 Screen Center가 아니라 Available Content Area Center를 기준으로 한다.

이 규칙은 Fold를 펼쳤을 때 특히 중요하다.

---

# 8. Content Container 개념

가장 중요한 실무 패턴 중 하나다.

Background는 전체 화면을 차지하지만 실제 UI는 중앙의 제한된 Content Container 안에 배치한다.

```text
┌─────────────────────────────────────────────┐
│                                             │
│             Background                      │
│                                             │
│        ┌─────────────────────────┐          │
│        │ Header                  │          │
│        │                         │          │
│        │       Illustration      │          │
│        │                         │          │
│        │       Bottom UI         │          │
│        └─────────────────────────┘          │
│                                             │
└─────────────────────────────────────────────┘
```

예상 값:

```text
Background
width = unlimited

Main Content
maxWidth = 600~800dp

Form / Button
maxWidth = 400~480dp

Illustration
maxWidth = 300~500dp
```

실제 값은 앱 디자인에 따라 조정 가능해야 한다.

핵심은 화면이 넓어진다고 Foreground UI 전체가 함께 늘어나지 않는 것이다.

---

# 9. Foldable에서 Width와 Height를 모두 고려한다

Galaxy Z Fold Cover는 대체로 좁고 세로로 긴 형태다.

```text
┌─────────┐
│ Header  │
│         │
│ Object  │
│         │
│         │
│ Bottom  │
└─────────┘
```

Fold를 펼치면 더 넓고 상대적으로 낮은 화면이 된다.

```text
┌─────────────────────────┐
│ Header                  │
│                         │
│         Object          │
│                         │
│         Bottom          │
└─────────────────────────┘
```

따라서 다음처럼 Width breakpoint 하나만 사용하는 것으로는 충분하지 않다.

```text
width >= 600
→ Fold Layout
```

중앙 Illustration 등은 Width와 Height를 동시에 고려해야 한다.

---

# 10. Foldable에서 중요한 Window 중심 사고

다음과 같이 특정 Device를 기준으로 분기하지 않는다.

```kotlin
if (device == GalaxyZFold) {
    FoldLayout()
}
```

대신 다음 정보를 기반으로 UI를 결정한다.

```text
Window Width
+
Window Height
+
Orientation
+
Window Size Class
+
Fold / Hinge Posture
```

폴더블은 펼친 상태에서도 Multi-window를 사용하면 앱이 다시 좁은 Window를 사용할 수 있다.

예:

```text
┌───────────────┬───────────────┐
│               │               │
│   YOUR APP    │    YouTube    │
│               │               │
└───────────────┴───────────────┘
```

따라서 Fold 상태 자체보다 실제 앱 Window 크기가 더 중요한 경우가 많다.

---

# 11. Compact / Medium / Expanded

디자인을 기기별로 만들지 않는다.

다음처럼 하지 않는다.

```text
Galaxy S
Galaxy S Ultra
Galaxy Z Fold Cover
Galaxy Z Fold Inner
Galaxy Tab
iPad
```

대신 Window Size 기준으로 설계한다.

### 갤럭시 Z Fold 6 / 7 / 8 접힘·펼침 해상도 및 Viewport 데이터

| 기기 모델 | 상태 | 물리 해상도 (Pixels) | 논리 해상도 (Viewport dp) | 화면 비율 | Breakpoint 구분 |
|---|---|---|---|---|---|
| **Galaxy Z Fold 6** | **접힘 (Cover)** | 968 × 2376 px | ~323 × 792 dp | ~22.1:9 | 폭이 좁은 해상도 (Compact) |
| **Galaxy Z Fold 6** | **펼침 (Main)** | 1856 × 2160 px | ~619 × 720 dp | ~7.0:8 | 폭이 넓은 해상도 (Medium) |
| **Galaxy Z Fold 7** | **접힘 (Cover)** | 1080 × 2520 px | ~360 × 840 dp | 21:9 | 폭이 좁은 해상도 (Compact) |
| **Galaxy Z Fold 7** | **펼침 (Main)** | 1968 × 2184 px | ~656 × 728 dp | ~8.9:10 | 폭이 넓은 해상도 (Medium) |
| **Galaxy Z Fold 8** | **접힘 (Cover)** | 1248 × 1972 px | ~416 × 657 dp | 16:10 | 폭이 넓은 해상도 (Wide / Medium) |
| **Galaxy Z Fold 8** | **펼침 (Main)** | 2448 × 1848 px | ~816 × 616 dp | 4:3 | 폭이 넓은 해상도 (Wide / Expanded) |
| **Galaxy Z Fold 8 (Ultra)** | **접힘 (Cover)** | 1080 × 2520 px | ~360 × 840 dp | 21:9 | 폭이 좁은 해상도 (Compact) |
| **Galaxy Z Fold 8 (Ultra)** | **펼침 (Main)** | 2256 × 2504 px | ~752 × 834 dp | ~9:10 | 폭이 넓은 해상도 (Medium) |

### 접힘/펼침 상태에 따른 폭 기준 및 레이아웃 분류

1. **폭이 좁은 해상도 (Narrow Width / Compact Class)**
   - **기준**: 세로 대비 가로 폭이 좁은 화면 (21:9 ~ 22.1:9 슬림 비율) 또는 `Window Width < 600 dp` (분할 화면 포함)
   - **해당 상태**: Galaxy Z Fold 6 / 7 / 8 Ultra **접힘 (Cover 화면, 323 ~ 360 dp)** 및 Multi-window 분할 화면
   - **레이아웃 대응 규칙**: 
     - 단일 컬럼(Single-column) 레이아웃 적용
     - 하단 내비게이션(Bottom Navigation) 배치
     - 커버 화면의 좁은 가로 폭에서도 텍스트나 버튼이 잘리지 않도록 좌우 패딩 최소화 및 Max-width(400~480 dp) 제한 설정

2. **폭이 넓은 해상도 (Wide Width / Medium & Expanded Class)**
   - **기준**: 폼팩터 비율상 가로 폭이 넓은 화면 (16:10, 4:3, ~9:10 등 넓은 폭 비율) 또는 `Window Width ≥ 600 dp`
     - **Medium / Wide**: Galaxy Z Fold 8 접힘 커버 화면(16:10), Z Fold 6/7/8 Ultra 펼침 화면
     - **Expanded**: Galaxy Z Fold 8 펼침 메인 화면(4:3 비율, 816 dp), 대형 태블릿
   - **해당 상태**: **Galaxy Z Fold 8 (접힘 커버 16:10 및 펼침 메인 4:3 전체)**, Galaxy Z Fold 6 / 7 / 8 Ultra **펼침 (Main 화면)**
   - **레이아웃 대응 규칙**:
     - 다중 컬럼(Multi-column / Master-Detail) 구성 전환 가능
     - 내비게이션 레일(Navigation Rail/Drawer) 사용
     - 화면 세로 대비 가로 비율이 넓어 단순 확대 방지를 위한 중앙 Content Container(Max-width 600~720 dp) 적용 및 배경 확장(Full Bleed) 분리

---

# 12. 디자이너에게 요청할 Resize Rule

디자이너에게 여러 해상도의 완성 화면만 요청하지 않는다.

각 UI 요소에 다음 정보를 명시하게 한다.

| Element | Resize | Position | Limit |
|---|---|---|---|
| Background SVG | Cover | Center | Crop 허용 |
| Center SVG | Aspect Fit | Content Center | Max Width |
| Header | Fixed | Top Anchor | Content Container |
| Bottom UI | Fixed | Bottom Anchor | Max Width |
| Horizontal Padding | Adaptive | - | Token |
| Content Area | Flexible | Center | Max Width |

Figma에서는 다음 요소를 적극적으로 사용한다.

- Auto Layout
- Constraints
- Min Width
- Max Width
- Min Height
- Max Height
- Hug Contents
- Fill Container
- Safe Area 개념

---

# 13. Flutter 구현 구조 예제

개념적인 예제:

```dart
Stack(
  children: [
    Positioned.fill(
      child: Background(),
    ),

    SafeArea(
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(
            maxWidth: 720,
          ),
          child: Column(
            children: [
              Header(),

              Expanded(
                child: Center(
                  child: ConstrainedBox(
                    constraints: const BoxConstraints(
                      maxWidth: 420,
                      maxHeight: 420,
                    ),
                    child: Illustration(),
                  ),
                ),
              ),

              ConstrainedBox(
                constraints: const BoxConstraints(
                  maxWidth: 480,
                ),
                child: BottomControls(),
              ),
            ],
          ),
        ),
      ),
    ),
  ],
)
```

실제 구현에서는 다음을 추가할 수 있다.

- LayoutBuilder
- MediaQuery
- Window Size Class
- Orientation
- Fold posture
- DisplayFeature / Hinge
- Multi-window 대응

---

# 14. 핵심 설계 규칙 요약

페이지 중간 또는 마지막에 큰 다이어그램으로 보여준다.

```text
Background
→ Full Screen + Cover

Illustration
→ Aspect Fit + Fluid Size + Max Size

Header
→ Top Anchor

Bottom UI
→ Bottom Anchor + Max Width

Foreground UI
→ Centered Content Container

Spacing
→ Flexible Area가 흡수

Foldable
→ Device 기준이 아니라 Window 기준
```

강조 문구:

> 화면이 커진다고 UI를 모두 키우지 않는다.  
> 더 넓어진 공간은 콘텐츠 자체를 확대하는 데 쓰기보다 여백, 정보 배치, 레이아웃 전환에 사용한다.

---

# 15. Fold / Hinge 대응

Fold / Hinge 위에 중요한 UI가 걸리지 않도록 한다.

잘못된 예:

```text
           Hinge
             ↓
┌────────────┬────────────┐
│            │            │
│       [ SUB│MIT ]       │
│            │            │
└────────────┴────────────┘
```

가능하면 중요한 컨트롤이나 텍스트가 Hinge를 가로지르지 않도록 배치한다.

Book posture 또는 Tabletop posture를 지원하는 앱에서는 Hinge를 단순 장애물이 아니라 Layout Divider로 활용할 수도 있다.

예:

```text
┌─────────────┬─────────────┐
│ List        │ Detail      │
│             │             │
│             │             │
└─────────────┴─────────────┘
```

또는 Tabletop:

```text
┌──────────────────────────┐
│         CONTENT          │
├──────────────────────────┤
│         CONTROL          │
└──────────────────────────┘
```

---

# 페이지 디자인 요구사항

웹페이지 자체도 Responsive하게 만든다.

추천 스타일:

- 밝고 미니멀한 기술 문서 스타일
- Apple / Material Design 문서와 유사한 여백 중심 구성
- 최대 콘텐츠 폭 약 1000~1200px
- 본문 텍스트 영역은 700~850px 정도
- 다이어그램은 넓은 영역 사용 가능
- 코드 블록은 syntax highlighting
- 모바일에서도 읽기 편하도록 구성

페이지 상단 Hero에는 다음 메시지를 강조한다.

제목 예시:

**Designing Adaptive Interfaces for Foldables**

또는 한국어:

**폴더블 시대의 Adaptive UI 설계**

부제:

**화면을 확대하지 말고, 레이아웃의 규칙을 설계하세요.**

---

# 시각화 요구사항

텍스트 설명만 나열하지 말고 CSS / HTML 기반의 간단한 Device Mockup 또는 Diagram을 만들어 각 개념을 시각화한다.

특히 다음 Before / After는 반드시 포함한다.

1. 일반 스마트폰 → Fold 펼침
2. 전체 UI 비례 확대의 잘못된 사례
3. Background만 Full Bleed이고 Content Container는 제한된 사례
4. Center Illustration Max Size 적용 전 / 후
5. Full Width CTA와 Max Width CTA 비교
6. Screen Center와 Available Content Area Center 차이
7. Fold / Hinge 위에 UI가 걸리는 잘못된 사례
8. Multi-window에서 다시 Compact layout으로 돌아가는 사례

가능하면 다이어그램은 SVG 또는 CSS로 직접 생성해서 해상도에 독립적으로 렌더링한다.

---

# 기술 요구사항

Codex가 새 프로젝트를 만든다면 다음 스택을 우선 고려한다.

- Next.js
- TypeScript
- React
- Tailwind CSS

또는 정적 사이트만 필요하다면:

- Vite
- React
- TypeScript
- Tailwind CSS

외부 백엔드는 필요하지 않다.

사이트는 정적 배포가 가능해야 한다.

배포 후보:

- GitHub Pages
- Vercel
- Cloudflare Pages

SEO를 위해 최소한 다음 메타 정보를 추가한다.

- title
- description
- Open Graph
- canonical
- viewport
- semantic HTML

---

# 참고 자료 영역

페이지 마지막에는 공식 자료 링크 영역을 둔다.

주요 참고 대상:

- Android Developers – Adaptive Apps
- Android Developers – Foldables
- Android Developers – Canonical Layouts
- Material 3 Adaptive Layout
- Flutter Adaptive & Responsive Design
- Apple Human Interface Guidelines – Layout / iPad 관련 문서

공식 문서 링크는 구현 시 최신 URL을 검색하여 확인한다.

---

# 구현 품질 기준

완성된 결과물은 단순 블로그 글처럼 보이면 안 된다.

좋은 결과:

- 개념마다 시각적 Diagram 존재
- 설명 → 잘못된 사례 → 권장 사례 흐름
- 모바일 / Fold / Tablet 비교가 즉시 이해됨
- 디자이너와 개발자 모두 읽을 수 있음
- 코드 예제는 보조 역할
- 디자인 원칙이 중심
- 폴더블을 특정 Samsung 모델에 종속시키지 않음
- Accessibility와 Safe Area도 고려

최종 페이지를 읽은 사람이 다음 질문에 답할 수 있어야 한다.

1. 왜 화면 전체를 비례 확대하면 안 되는가?
2. Background와 Foreground는 왜 다른 Resize Rule을 가져야 하는가?
3. Illustration에 Max Size가 왜 필요한가?
4. Top / Bottom UI는 어디를 기준으로 배치해야 하는가?
5. Foldable에서는 왜 Device가 아니라 Window를 기준으로 해야 하는가?
6. Figma에서 디자이너가 어떤 Constraint를 정의해야 하는가?
7. 개발자는 이 디자인을 어떤 Layout 구조로 옮길 수 있는가?

이 요구사항을 기반으로 먼저 전체 정보 구조와 페이지 디자인을 설계한 뒤, 실제 웹페이지를 구현한다.
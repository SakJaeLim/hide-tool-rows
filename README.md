# hide-tool-rows

Claude Code 화면에서 도구 실행 줄(Read, Bash 같은 줄과 그 밑의 결과)을 숨기는 mod입니다.

A Claude Code mod that hides tool-call rows. Errors, interrupted rows, permission prompts and the ctrl+o view stay visible. Toggle it with `/toolrows`.

- 오류 줄, 중단된 줄, 권한 확인 창, ctrl+o 펼친 화면은 그대로 보입니다
- `/toolrows`로 켜고 끕니다. `/toolrows show`는 보이기, `/toolrows hide`는 숨기기, 뒤를 비우면 지금 상태를 바꿉니다
- 켜고 끈 상태는 다음 세션에도 이어집니다

## 설치

터미널 세션의 입력창에서:

```
/plugin install hide-tool-rows --marketplace SakJaeLim/hide-tool-rows
```

마켓플레이스를 더할지 물으면 `y`, 범위는 Enter(사용자 범위)를 누릅니다.

셸에서:

```
claude plugin install hide-tool-rows --marketplace SakJaeLim/hide-tool-rows
```

데스크톱 앱처럼 `/plugin`이 안 되는 곳에서는 입력창 옆 +를 누르고 Plugins, Add marketplace에 `SakJaeLim/hide-tool-rows`를 넣은 뒤 Add plugin을 누릅니다.

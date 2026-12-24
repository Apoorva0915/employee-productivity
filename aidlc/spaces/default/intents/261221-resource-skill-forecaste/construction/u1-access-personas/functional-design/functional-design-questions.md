# Functional Design Questions — u1-access-personas

## Q1. [Architect] Where should the forecaster persona be stored?

A. Store an optional Project Manager or Management persona in a separate record beside the existing user. Every pilot_admin is System Admin without a stored persona.
B. Replace the existing user role with the forecaster persona.
C. Store the persona in the session cookie only.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Store an optional Project Manager or Management persona in a separate record beside the existing user. Every pilot_admin is System Admin without a stored persona.

## Q2. [Architect] How should sign-in choose the landing page?

A. Password login, SSO callback, and registration all use the access landing decision. The existing sign-in page carries an optional same-origin next path. After success, the browser follows that landing path.
B. Keep sending every successful sign-in to Tasks.
C. Add a separate forecaster login.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Password login, SSO callback, and registration all use the access landing decision. The existing sign-in page carries an optional same-origin next path. After success, the browser follows that landing path.

## Q3. [Architect] How should the shared header learn the persona?

A. The signed-in layout loads the access context and passes persona, forecaster links, and the forecast window into the shared header. The shell itself does not call access.
B. The shell calls access directly.
C. Show the persona only on forecaster pages.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. The signed-in layout loads the access context and passes persona, forecaster links, and the forecast window into the shared header. The shell itself does not call access.

## Q4. [Architect] How should audit entries be kept insert-only?

A. Append audit entries only inside the same transaction as the change. Refuse update and delete of audit entries.
B. Allow a System Admin to correct an audit entry.
C. Write audit entries after the change commits.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Append audit entries only inside the same transaction as the change. Refuse update and delete of audit entries.

## Q5. [Architect] What happens when a later unit has not registered its contribution?

A. An absent owned-projects provider returns no owned projects. An absent AI-log provider returns an empty AI log. An absent tracker-count provider leaves the count unset. Later units register when the application starts.
B. Fail every access request until every later unit is registered.
C. Have access create later units' records itself.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. An absent owned-projects provider returns no owned projects. An absent AI-log provider returns an empty AI log. An absent tracker-count provider leaves the count unset. Later units register when the application starts.

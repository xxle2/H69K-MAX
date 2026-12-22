#!/bin/sh
# Git credential helper for the local release tool. The token comes from the
# process environment and is never written to the repository.
[ "$1" = "get" ] || exit 0
[ -n "$GITHUB_TOKEN" ] || exit 1
printf '%s\n' 'username=x-access-token'
printf '%s\n' "password=$GITHUB_TOKEN"
